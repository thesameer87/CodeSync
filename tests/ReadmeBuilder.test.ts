import { describe, it, expect } from 'vitest';
import { ReadmeBuilder } from '../src/core/domain/ReadmeBuilder';
import type { Submission } from '../src/core/domain/Submission';

describe('ReadmeBuilder Snapshot', () => {
  it('should deterministically generate the exact standard template header', () => {
    const mockSubmission: Submission = {
      id: 'sub-123',
      problemId: '1',
      problemSlug: '1-two-sum',
      problemTitle: '1. Two Sum',
      difficulty: 'Easy',
      language: 'Java',
      code: 'class Solution {}',
      runtime: '2 ms',
      memory: '41.2 MB',
      platform: 'leetcode',
      timestamp: 1700000000000,
    };

    const markdown = ReadmeBuilder.build(mockSubmission);

    expect(markdown).toContain('# 1. Two Sum');
    expect(markdown).toContain('**Difficulty:** Easy');
    expect(markdown).toContain('**Language:** Java');
    expect(markdown).toContain('---');
  });
});
