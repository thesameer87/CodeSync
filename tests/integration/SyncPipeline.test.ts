import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SyncEngine } from '../../src/core/engine/SyncEngine';
import { SyncContext } from '../../src/core/engine/SyncContext';
import { ReadmeStep } from '../../src/core/engine/steps/ReadmeStep';
import { AiStep } from '../../src/core/engine/steps/AiStep';
import { GitHubStep } from '../../src/core/engine/steps/GitHubStep';
import type { Submission } from '../../src/core/domain/Submission';

// Mock dependencies
vi.mock('../../src/core/storage/StorageAdapter', () => ({
  StorageAdapter: {
    get: vi.fn(),
    set: vi.fn()
  }
}));

vi.mock('../../src/adapters/ai/OpenAIAdapter', () => {
  return {
    OpenAIAdapter: class {
      generateExplanation = vi.fn().mockRejectedValue(new Error('Mock AI Timeout'));
    }
  };
});

vi.mock('../../src/adapters/github/GitHubAdapter', () => {
  return {
    GitHubAdapter: class {
      uploadCommit = vi.fn().mockRejectedValue(new Error('Mock GitHub Offline'));
    }
  };
});

describe('SyncPipeline Integration - Error Trapping', () => {
  let engine: SyncEngine;
  
  beforeEach(() => {
    vi.clearAllMocks();
    engine = new SyncEngine([
      new ReadmeStep(),
      new AiStep(),
      new GitHubStep()
    ]);
  });

  it('should gracefully degrade on AI failure and halt on GitHub failure', async () => {
    const submission: Submission = {
      id: '99',
      problemTitle: 'Test Problem',
      problemSlug: 'test-problem',
      difficulty: 'Medium',
      language: 'Python3',
      code: 'print("Test")',
      runtime: '10ms',
      memory: '14MB',
      platform: 'leetcode',
      timestamp: Date.now()
    };

    const context: SyncContext = {
      id: 'test-uuid-123',
      submission,
      status: 'PENDING',
      retryCount: 0,
      timestamps: { startedAt: Date.now() },
      artifacts: {}
    };

    // Run the engine directly
    const finalContext = await engine.run(context, async () => {});

    // AI Step should fail non-fatally and fallback to smart analysis, pipeline continues
    // GitHub Step should fail, and pipeline catches it and marks FAILED
    expect(finalContext.status).toBe('FAILED');
    expect(finalContext.artifacts.readmeContent).toBeDefined();
    expect(finalContext.artifacts.aiExplanation).toBeDefined(); // Smart fallback analysis injected
  });
});
