import type { PlatformProvider } from '../../core/domain/PlatformProvider';
import type { Submission } from '../../core/domain/Submission';
import { SubmissionValidator } from '../../core/domain/SubmissionValidator';
import { LeetCodeClient } from './LeetCodeClient';
import { Logger } from '../../core/utils/Logger';

export class LeetCodeProvider implements PlatformProvider {
  private readonly platformName = 'LeetCode';

  detect(onManualSyncRequested: (submission: Submission, isForce: boolean, updateUI: (status: 'SYNCING' | 'SYNCED' | 'ALREADY_SYNCED' | 'FAILED') => void) => void): void {
    let currentSubmissionId = '';

    const checkAndInject = () => {
      // 1. Detect submission context
      const match = window.location.href.match(/leetcode\.com\/.*\/submissions\/(\d+)/);
      if (!match) {
        currentSubmissionId = '';
        return;
      }
      
      const newSubmissionId = match[1];
      
      // Prevent duplicate injection on the same submission page
      if (newSubmissionId === currentSubmissionId && document.getElementById('codesync-btn')) {
        return;
      }

      currentSubmissionId = newSubmissionId;

      // 2. Find injection point (container of Solution/Analysis buttons)
      const container = document.querySelector('.flex.flex-none.gap-2:not(.justify-center):not(.justify-between)');
      if (!container) return;

      if (document.getElementById('codesync-btn')) {
         document.getElementById('codesync-btn')?.remove();
      }

      // 3. Inject Button
      const btn = document.createElement('button');
      btn.id = 'codesync-btn';
      btn.textContent = 'Sync with CodeSync';
      btn.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 4px 10px;
        font-size: 13px;
        font-weight: 600;
        color: white;
        background-color: #eab308;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        margin-left: 12px;
        transition: all 0.2s ease-in-out;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      `;
      
      // 4. Click Handler
      btn.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (btn.disabled) return;
        
        Logger.info('LeetCodeProvider', `[sub:${newSubmissionId}] MANUAL_SYNC_CLICKED`);
        
        // Capture resync intent BEFORE modifying the button's text
        const isReSync = btn.textContent?.includes('Already Synced') || false;

        btn.textContent = '⟳ Syncing...';
        btn.style.backgroundColor = '#64748b'; // slate-500
        btn.disabled = true;
        btn.style.cursor = 'not-allowed';

        try {
          // 5. API Client Call
          const rawDetails = await LeetCodeClient.fetchSubmissionDetails(newSubmissionId);
          
          // Format problem number with 4 leading zeros (e.g. 0001-two-sum)
          const qId = rawDetails.question.questionFrontendId || rawDetails.question.questionId || '';
          const paddedId = qId ? qId.padStart(4, '0') + '-' : '';
          const folderSlug = `${paddedId}${rawDetails.question.titleSlug}`;
          const formattedTitle = qId ? `${qId}. ${rawDetails.question.title}` : rawDetails.question.title;

          // 6. Normalize into Domain Model
          const submissionData: Partial<Submission> = {
            id: `lc-${newSubmissionId}`,
            problemId: qId,
            problemSlug: folderSlug,
            problemTitle: formattedTitle,
            problemContent: rawDetails.question.content,
            difficulty: rawDetails.question.difficulty as Submission['difficulty'],
            language: rawDetails.lang.verboseName,
            code: rawDetails.code,
            runtime: rawDetails.runtimeDisplay,
            memory: rawDetails.memoryDisplay,
            platform: this.platformName,
            timestamp: Date.now()
          };

          SubmissionValidator.validate(submissionData);
          const submission = Object.freeze(submissionData) as Submission;
          
          // 7. Emit Request
          onManualSyncRequested(submission, isReSync, (status) => {
            if (status === 'SYNCED') {
              btn.textContent = '✓ Synced';
              btn.style.backgroundColor = '#22c55e'; // green-500
              btn.disabled = false;
              btn.style.cursor = 'pointer';
              Logger.info('LeetCodeProvider', `[sub:${newSubmissionId}] UI_SUCCESS_RECEIVED`);
            } else if (status === 'ALREADY_SYNCED') {
              btn.textContent = '✓ Already Synced (Click to Re-sync)';
              btn.style.backgroundColor = '#14b8a6'; // teal-500
              btn.disabled = false;
              btn.style.cursor = 'pointer';
            } else if (status === 'FAILED') {
              btn.textContent = '✕ Sync Failed (Retry)';
              btn.style.backgroundColor = '#ef4444'; // red-500
              btn.disabled = false;
              btn.style.cursor = 'pointer';
            } else if (status === 'SYNCING') {
               btn.textContent = '⟳ Syncing...';
               btn.style.backgroundColor = '#64748b';
               btn.disabled = true;
               btn.style.cursor = 'not-allowed';
            }
          });
        } catch (error: unknown) {
          btn.textContent = '✕ Sync Failed (Retry)';
          btn.style.backgroundColor = '#ef4444'; // red-500
          btn.disabled = false;
          btn.style.cursor = 'pointer';
          console.error('[CodeSync] LeetCodeProvider extraction or sync failed:', error);
        }
      };

      container.appendChild(btn);
    };

    checkAndInject();
    const observer = new MutationObserver(() => checkAndInject());
    observer.observe(document.body, { childList: true, subtree: true });
  }
}
