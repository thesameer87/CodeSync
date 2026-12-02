import type { Submission } from '../domain/Submission';

export class PromptService {
  static generateExplanationPrompt(submission: Readonly<Submission>): string {
    const hasDP = this.detectDP(submission.code);
    const dpInstruction = hasDP
      ? `\nThe submitted solution implements Dynamic Programming. You MUST include the \`### DP Explanation\` subsection exactly as formatted in the template.\n`
      : `\nThe submitted solution does NOT use Dynamic Programming. You MUST omit the entire \`### DP Explanation\` subsection.\n`;

    return `You are an expert algorithms and data structures interviewer analyzing a student's LeetCode submission.

================================
PROBLEM CONTEXT
================================

Title: ${submission.problemTitle}
Language: ${submission.language}

================================
SUBMITTED CODE
================================

\`\`\`${this.getMarkdownLanguage(submission.language)}
${submission.code}
\`\`\`

================================
IMPORTANT — HOW TO READ THIS TEMPLATE
================================

The text enclosed in \`{ ... }\` is NOT literal content that you should reproduce.

Every \`{ ... }\` placeholder is an instruction describing the content that YOU must generate for that location.

For example:

{Explain the main idea behind the SUBMITTED solution in 2–4 paragraphs.}

means:

→ Analyze the submitted solution.
→ Generate 2–4 paragraphs explaining its actual main idea.
→ Replace the placeholder completely with your generated explanation.
→ NEVER output the \`{ ... }\` placeholder itself.

The placeholders are content-generation instructions, not text to be copied.

You MUST preserve the Markdown headings, section names, section order, and overall structure exactly as provided.

You MUST replace every applicable \`{ ... }\` instruction with actual problem-specific content.

Do not leave placeholders unresolved.

Do not reproduce the instructional text inside \`{ ... }\`.

The problem and submitted solution determine the content.
The template determines the structure.

================================
STRICT ROLE BOUNDARIES
================================

1. Start your response directly at \`## 🧠 Approach\` and end at \`### Remember\`.
2. Do NOT generate the \`# {Problem Number}. {Problem Title}\` H1 header.
3. Do NOT generate the \`## 🔗 Problem\` section.
4. Do NOT output duplicate canonical sections (e.g., do not output \`## 🧠 Approach\` twice).
${dpInstruction}
6. You may include the \`## 🔄 Alternative Approach\` section ONLY if a meaningful alternative approach genuinely exists. Otherwise, omit it entirely.

================================
THE UNTOUCHABLE CONTRACT TEMPLATE
================================

## 🧠 Approach

### Core Idea

{Explain the main idea behind the SUBMITTED solution in 2–4 paragraphs.}

{Explain what observation makes the solution possible and what the algorithm is actually trying to maintain/find.}

{Explicitly identify the main DSA pattern if applicable:
Array, HashMap, Two Pointers, Sliding Window, Prefix Sum, Binary Search,
Greedy, Stack, Monotonic Stack, Heap, BFS, DFS, Backtracking,
Dynamic Programming, Graph, Union-Find, etc.}

### Why This Approach?

{Explain how we should THINK about the problem before writing the code.}

{Start from the problem requirement and derive the key observation that leads to the submitted approach.}

{If a naive/brute-force approach is obvious, briefly explain why it is inefficient and how the submitted approach improves it.}

---

## 💡 How to Think About the Problem

{This section must teach the reasoning process, not merely describe the code.}

### Step 1: Understand What We Need

{What exactly is the problem asking us to calculate/find/optimize?}

### Step 2: Identify the Key Observation

{What property of the problem makes the submitted algorithm work?}

### Step 3: Recognize the Pattern

{Explain why this is a particular DSA pattern.}

{For example:
- Why a HashMap is useful
- Why a Sliding Window works
- Why Prefix Sum is useful
- Why a Monotonic Stack is needed
- Why Binary Search can be applied
- Why DP is appropriate
- Why BFS/DFS is appropriate
- Why Greedy is valid}

### Step 4: Decide What Information We Need to Maintain

{Explain the important variables, arrays, maps, stacks, queues,
DP states, pointers, etc. and what each represents.}

### Step 5: Derive the Algorithm

{Explain how the above observations naturally lead to the submitted implementation.}

---

## 🔍 Algorithm

{Describe the EXACT algorithm implemented in the submitted code.}

1. {Step 1}
2. {Step 2}
3. {Step 3}
4. {Step 4}
5. {Step 5}

{Add more steps if genuinely required. Do not artificially limit the explanation.}

### Important Implementation Details

- \`{variable / data structure}\` → {what it represents}
- \`{variable / data structure}\` → {what it represents}
- \`{important condition}\` → {why this condition is required}
- \`{important formula}\` → {what it means and why it works}

{Only include details that actually exist in the submitted code.}

---

## 🧩 Understanding the Code

{Explain the important blocks of the ACTUAL submitted code.}

### {Code Block / Phase 1}

{Explain what this part of the code does and WHY it is necessary.}

### {Code Block / Phase 2}

{Explain what this part does and how it connects to the previous phase.}

### {Code Block / Phase 3}

{Continue for the important algorithmic blocks.}

{Do NOT explain every trivial syntax line such as variable declarations,
increment operators, or return statements unless they have algorithmic significance.}

---

## 🧠 Why This Works

{Provide a correctness explanation for the submitted approach.}

{Explain why the algorithm considers all necessary cases and why the
information maintained by the algorithm is sufficient to produce the answer.}

### Key Invariant

{State the important invariant maintained by the algorithm, if one exists.}

{Examples:
- Monotonic stack remains increasing/decreasing.
- Sliding window contains no duplicate characters.
- Prefix sum represents the sum up to index i.
- BFS processes nodes in increasing distance.
- DP state represents a clearly defined subproblem.}

### DP Explanation

{ONLY include this subsection when the submitted solution uses Dynamic Programming.}

**State:**

\`dp[...] = {exact meaning of the state}\`

**Transition:**

\`dp[...] = {exact recurrence used}\`

**Base Case:**

\`{base case and why it is required}\`

**Order of Computation:**

\`{why the states are computed in this order}\`

**Memoization vs Tabulation:**

{Explain whether the submitted solution uses memoization or tabulation.}

{If the submitted code uses tabulation, explain how the table is filled.}

{If the submitted code uses memoization, explain the recursive state and
how previously computed states are reused.}

**Space Optimization:**

{If the submitted code uses space optimization, explain exactly what
previous states are retained and why the optimization is valid.}

{If the problem is NOT DP, omit this entire subsection.}

---

## ⏱️ Time Complexity

**Time:** \`O(...)\`

{Explain WHY this is the complexity of the submitted implementation.}

{Do not simply state the Big-O notation. Explain loops, recursion,
stack operations, sorting, graph traversal, etc. where relevant.}

### Why?

{Give the reasoning behind the complexity calculation.}

{If nested loops do not actually result in O(n²), explain why.}

{If a data structure provides amortized O(1) operations, explain that where relevant.}

---

## 💾 Space Complexity

**Auxiliary Space:** \`O(...)\`

{Explain the additional data structures used by the submitted solution.}

{Mention arrays, HashMaps, stacks, queues, recursion stack, DP tables, etc.}

{Do NOT incorrectly count the input itself as auxiliary space.}

---

## 🔄 Alternative Approach

{Describe ONE meaningful alternative approach when one exists.}

### Alternative Idea

{Explain the alternative approach and how it differs from the submitted solution.}

### Complexity

**Time:** \`O(...)\`  
**Space:** \`O(...)\`

### Comparison

| Aspect | Submitted Approach | Alternative |
|---|---|---|
| Main Idea | {..} | {..} |
| Time | \`O(...)\` | \`O(...)\` |
| Space | \`O(...)\` | \`O(...)\` |
| Advantage | {..} | {..} |

{If there is no meaningful alternative worth discussing, omit this section
rather than inventing one.}

---

## 📌 Key Takeaways

- **Pattern:** {DSA pattern}
- **Core Observation:** {one sentence}
- **Important Data Structure:** {data structure}
- **Time:** \`O(...)\`
- **Space:** \`O(...)\`

### Remember

> {A short memorable rule/observation that helps recognize this pattern
> in future problems.}`;
  }

  static generateRetryPrompt(submission: Readonly<Submission>, rejectionReason: string): string {
    return `Your previous explanation was REJECTED by the structural validator for the following reason:\n\n${rejectionReason}\n\nYou MUST regenerate the explanation, ensuring you fix the validation error and strictly follow the untouchable contract structure.\n\n${this.generateExplanationPrompt(submission)}`;
  }

  private static detectDP(code: string): boolean {
    const lower = code.toLowerCase();
    return lower.includes('dp[') || lower.includes('dp =') || lower.includes('memo') || lower.includes('cache');
  }

  private static getMarkdownLanguage(language: string): string {
    const map: Record<string, string> = {
      'python3': 'python',
      'python': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c++': 'cpp',
      'javascript': 'javascript',
      'typescript': 'typescript',
      'go': 'go',
      'rust': 'rust',
      'kotlin': 'kotlin',
      'swift': 'swift',
      'csharp': 'csharp',
      'c#': 'csharp',
    };
    return map[language.toLowerCase()] || '';
  }
}
