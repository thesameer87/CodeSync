import { describe, it, expect } from 'vitest';
import { AIValidator } from '../src/core/ai/AIValidator';

describe('AIValidator README Contract', () => {
  const validExplanation = `## 🧠 Approach

### Core Idea
This is a monotonic stack approach.

### Why This Approach?
Because it's O(N).

---

## 💡 How to Think About the Problem

### Step 1
Understand the problem.
### Step 2
Identify key observation.
### Step 3
Recognize pattern.
### Step 4
Decide what to maintain.
### Step 5
Derive algorithm.

---

## 🔍 Algorithm

1. Initialize stack.

### Important Implementation Details
- stack -> monotonic stack

---

## 🧩 Understanding the Code

### Phase 1
Push to stack.

---

## 🧠 Why This Works

It maintains strictly increasing order.

### Key Invariant
Stack elements are sorted.

---

## ⏱️ Time Complexity

**Time:** O(N)

### Why?
Because each element is pushed once.

---

## 💾 Space Complexity

**Auxiliary Space:** O(N)
For the stack.

---

## 📌 Key Takeaways

- Pattern: Monotonic Stack
- Core Observation: Something.
- Important Data Structure: Stack
- Time: O(N)
- Space: O(N)

### Remember
> Use monotonic stack for next greater element.`;

  const validExplanationWithDPAndAlt = `## 🧠 Approach

### Core Idea
This is a DP approach.

### Why This Approach?
Because of overlapping subproblems.

---

## 💡 How to Think About the Problem

### Step 1
Understand the problem.
### Step 2
Identify key observation.
### Step 3
Recognize pattern.
### Step 4
Decide what to maintain.
### Step 5
Derive algorithm.

---

## 🔍 Algorithm

1. Initialize DP table.

### Important Implementation Details
- dp -> state

---

## 🧩 Understanding the Code

### Phase 1
Fill DP table.

---

## 🧠 Why This Works

Optimal substructure.

### Key Invariant
Maintains max profit.

### DP Explanation
**State:**
dp[i]

**Transition:**
dp[i] = dp[i-1] + 1

**Base Case:**
dp[0] = 0

**Order of Computation:**
Left to right.

**Memoization vs Tabulation:**
Tabulation.

**Space Optimization:**
None.

---

## ⏱️ Time Complexity

**Time:** O(N)

### Why?
Single pass.

---

## 💾 Space Complexity

**Auxiliary Space:** O(N)
For the DP table.

---

## 🔄 Alternative Approach

### Alternative Idea
Recursion.

### Complexity
O(2^N)

### Comparison
DP is better.

---

## 📌 Key Takeaways

- Pattern: DP
- Core Observation: Something.
- Important Data Structure: Array
- Time: O(N)
- Space: O(N)

### Remember
> overlapping subproblems.`;

  it('should accept a perfectly structured explanation without DP/Alt', () => {
    expect(() => AIValidator.sanitizeAndValidate(validExplanation)).not.toThrow();
  });

  it('should accept a perfectly structured explanation WITH DP and Alternative', () => {
    expect(() => AIValidator.sanitizeAndValidate(validExplanationWithDPAndAlt)).not.toThrow();
  });

  it('should strip conversational filler', () => {
    const withFiller = 'Here is the explanation:\n\n' + validExplanation;
    const result = AIValidator.sanitizeAndValidate(withFiller);
    expect(result).not.toContain('Here is the explanation');
    expect(result.startsWith('## 🧠 Approach')).toBe(true);
  });

  it('should reject if a mandatory section is missing', () => {
    const missingAlgorithm = validExplanation.replace('## 🔍 Algorithm', '## 🔍 Algo (MISTAKE)');
    expect(() => AIValidator.sanitizeAndValidate(missingAlgorithm)).toThrow(/Missing mandatory section "## 🔍 Algorithm"/);
  });

  it('should reject if section order is wrong', () => {
    // Swap Time and Space
    const swapped = validExplanation
      .replace('## ⏱️ Time Complexity', '## SPACE_TEMP')
      .replace('## 💾 Space Complexity', '## ⏱️ Time Complexity')
      .replace('## SPACE_TEMP', '## 💾 Space Complexity');
    
    expect(() => AIValidator.sanitizeAndValidate(swapped)).toThrow(/Incorrect section order/);
  });

  it('should reject duplicate canonical sections', () => {
    const duplicate = validExplanation + '\n\n## 🧠 Approach\nDuplicate approach.';
    expect(() => AIValidator.sanitizeAndValidate(duplicate)).toThrow(/Duplicate section "## 🧠 Approach" found/);
  });

  it('should reject H1 title', () => {
    const withTitle = '# 1. Two Sum\n\n' + validExplanation;
    expect(() => AIValidator.sanitizeAndValidate(withTitle)).toThrow(/contains a H1 title block/);
  });

  it('should reject Problem Link', () => {
    const withLink = validExplanation + '\n\n## 🔗 Problem\n[Link](url)';
    expect(() => AIValidator.sanitizeAndValidate(withLink)).toThrow(/contains "## 🔗 Problem"/);
  });

  it('should reject unknown top-level sections', () => {
    const withHallucination = validExplanation.replace('---', '---\n\n## Random Hallucination\n\nThis should fail.\n\n---');
    expect(() => AIValidator.sanitizeAndValidate(withHallucination)).toThrow(/Unknown or hallucinatory top-level section/);
  });

  it('should reject if DP Explanation is placed outside Why This Works', () => {
    const wrongDP = validExplanationWithDPAndAlt.replace('### DP Explanation', '### TEMP_DP')
      .replace('### Alternative Idea', '### DP Explanation\n\n### Alternative Idea');
    expect(() => AIValidator.sanitizeAndValidate(wrongDP)).toThrow(/must be inside "## 🧠 Why This Works"/);
  });

  it('should reject if a mandatory subsection is missing', () => {
    const missingCoreIdea = validExplanation.replace('### Core Idea', '### Core Thought');
    expect(() => AIValidator.sanitizeAndValidate(missingCoreIdea)).toThrow(/Missing internal subsection "### Core Idea" under "## 🧠 Approach"/);
  });
});
