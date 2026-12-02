import { describe, it, expect } from 'vitest';
import { PromptService } from '../src/core/ai/PromptService';
import { AIValidator } from '../src/core/ai/AIValidator';
import type { Submission } from '../src/core/domain/Submission';

describe('PromptService & AIValidator Specification Tests', () => {
  const sampleSubmission: Submission = {
    id: 'test-sub-1',
    problemId: '62',
    problemTitle: 'Unique Paths',
    problemSlug: '0062-unique-paths',
    problemContent: '<p>A robot is located at the top-left corner of a <code>m x n</code> grid...</p>',
    difficulty: 'Medium',
    language: 'Java',
    code: 'class Solution {\n    public int uniquePaths(int m, int n) {\n        int[] dp = new int[n];\n        return dp[n-1];\n    }\n}',
    runtime: '0 ms',
    memory: '40.4 MB',
    platform: 'leetcode',
    timestamp: 1723140000000
  };

  it('Test 1 — Problem statement included', () => {
    const prompt = PromptService.generateExplanationPrompt(sampleSubmission);
    expect(prompt).toContain('Unique Paths');
  });

  it('Test 2 — User code included', () => {
    const prompt = PromptService.generateExplanationPrompt(sampleSubmission);
    expect(prompt).toContain('class Solution');
  });

  it('Test 3 — Language included', () => {
    const prompt = PromptService.generateExplanationPrompt(sampleSubmission);
    expect(prompt).toContain('Java');
  });

  it('Test 4 — Structured output validation: valid output passes validation', () => {
    const validOutput = `## 🧠 Approach

### Core Idea
Dynamic programming solution.

### Why This Approach?
Reduces time complexity.

---

## 💡 How to Think About the Problem

### Step 1: Understand What We Need
Count paths.

### Step 2: Identify the Key Observation
State transitions.

### Step 3: Recognize the Pattern
DP pattern.

### Step 4: Decide What Information We Need to Maintain
1D array.

### Step 5: Derive the Algorithm
Loop iteration.

---

## 🔍 Algorithm

1. Initialize dp array.
2. Loop through grid.

### Important Implementation Details
- dp array -> tracks state

---

## 🧩 Understanding the Code

### Core Loop
Updates values.

---

## 🧠 Why This Works

Correct transition.

### Key Invariant
Sum of previous cells is current cell.

---

## ⏱️ Time Complexity

**Time:** \`O(m * n)\`

### Why?
Two nested loops.

---

## 💾 Space Complexity

**Auxiliary Space:** \`O(n)\`

---

## 📌 Key Takeaways
- **Pattern:** DP
- **Core Observation:** Path sum
- **Important Data Structure:** Array
- **Time:** \`O(m * n)\`
- **Space:** \`O(n)\`

### Remember
> Test state transitions.`;

    expect(() => AIValidator.sanitizeAndValidate(validOutput)).not.toThrow();
  });
});
