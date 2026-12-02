import { Logger } from '../core/utils/Logger';
import { MessageBus } from '../core/messaging/MessageBus';
import { LeetCodeProvider } from '../providers/leetcode/LeetCodeProvider';
import type { Submission } from '../core/domain/Submission';

const CONTEXT = 'ContentScript';

Logger.info(CONTEXT, 'Content Script injected. Initializing LeetCode Provider.');

const provider = new LeetCodeProvider();

provider.detect(async (submission: Submission, isForce: boolean, updateButtonStatus) => {
  Logger.info(CONTEXT, `Manual sync requested for problem: ${submission.problemSlug}`);
  
  try {
    // Emitting the event exactly as defined in the Event Catalog
    const response = await MessageBus.sendToBackground<{ status?: 'SYNCING' | 'SYNCED' | 'ALREADY_SYNCED' | 'FAILED' }>({
      type: 'MANUAL_SYNC_REQUEST',
      source: 'content_script',
      payload: submission,
      force: isForce
    });

    if (response && response.status) {
      updateButtonStatus(response.status);
    } else {
      updateButtonStatus('FAILED');
    }
  } catch (error) {
    Logger.error(CONTEXT, `Message bus failed or timed out`, error as Error);
    updateButtonStatus('FAILED');
  }
});
