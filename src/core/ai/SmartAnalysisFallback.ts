import type { Submission } from '../domain/Submission';

export class SmartAnalysisFallback {
  static generate(submission: Readonly<Submission>): string {
    const title = submission.problemTitle.replace(/^\d+\.\s*/, '');
    const technique = this.detectTechnique(submission);
    const timeComplexity = this.estimateTimeComplexity(submission.code);
    const spaceComplexity = this.estimateSpaceComplexity(submission.code);
    const isDP = technique.name === 'Dynamic Programming';

    const dpExplanation = isDP
      ? `\n### DP Explanation\n\n**State:**\n\n\`dp[i]\` represents the computed optimal state for step \`i\`.\n\n**Transition:**\n\nThe current state is derived from previous optimal states.\n\n**Base Case:**\n\nInitial states are pre-filled to prevent out-of-bounds computation.\n\n**Order of Computation:**\n\nIterative or recursive traversal to ensure dependencies are computed first.\n\n**Memoization vs Tabulation:**\n\nThe code uses the structure defined in the submitted snippet.\n\n**Space Optimization:**\n\nDepends on whether the full array or only recent states are kept.\n`
      : '';

    return `## 🧠 Approach

### Core Idea

The submitted solution solves **${title}** using ${technique.name}. The algorithm evaluates input states and applies ${technique.description} to achieve an optimal solution without unnecessary computations.

It observes the primary constraints of the problem and leverages ${technique.name} to maintain efficiency.

### Why This Approach?

Recognizing that **${title}** requires efficient state processing, the approach leverages ${technique.name} properties to eliminate redundant branches and compute results directly rather than using a naive brute-force search.

---

## 💡 How to Think About the Problem

### Step 1: Understand What We Need

Identify the core targets and constraints of **${title}**.

### Step 2: Identify the Key Observation

Recognize the structural property of the problem that enables an efficient algorithm.

### Step 3: Recognize the Pattern

Apply ${technique.name} to optimize the search space.

### Step 4: Decide What Information We Need to Maintain

Track the necessary state variables, arrays, pointers, or data structures.

### Step 5: Derive the Algorithm

Construct the loop iterations and conditional state transitions.

---

## 🔍 Algorithm

1. Receive input data and initialize operational structures.
2. Apply ${technique.name} evaluation to process constraints for **${title}**.
3. Update solution state according to logic rules.
4. Return final computed outcome.

### Important Implementation Details

- \`solution state\` → Maintains current progress and intermediate results.

---

## 🧩 Understanding the Code

### Core Processing Block

Evaluates input elements sequentially or recursively using ${technique.name}.

---

## 🧠 Why This Works

The mathematical and algorithmic properties of ${technique.name} guarantee that all valid constraints for **${title}** are satisfied without missing edge cases.

### Key Invariant

Maintains valid state properties throughout execution.
${dpExplanation}
---

## ⏱️ Time Complexity

**Time:** \`${timeComplexity}\`

### Why?

Dependent on input length and operations executed during traversal.

---

## 💾 Space Complexity

**Auxiliary Space:** \`${spaceComplexity}\`

Allocated data structures or recursion stack memory.

---

## 📌 Key Takeaways

- **Pattern:** ${technique.name}
- **Core Observation:** Optimal state evaluation avoids redundant checks.
- **Important Data Structure:** Primary variables / collections used in code.
- **Time:** \`${timeComplexity}\`
- **Space:** \`${spaceComplexity}\`

### Remember

> Carefully analyze state transitions and boundary constraints when solving similar problems.`;
  }

  private static detectTechnique(submission: Readonly<Submission>): { name: string; description: string } {
    const lower = submission.code.toLowerCase();
    
    if (lower.includes('dp[') || lower.includes('dp =') || lower.includes('memo') || lower.includes('cache')) {
      return {
        name: 'Dynamic Programming',
        description: 'state transitions and overlapping subproblem memoization'
      };
    } else if (lower.includes('stack') || lower.includes('.pop(') || lower.includes('.push(')) {
      return {
        name: 'Monotonic Stack / Stack',
        description: 'stack operations to maintain element ordering and track next/previous boundaries'
      };
    } else if (lower.includes('hashmap') || lower.includes('map<') || lower.includes('map.put') || lower.includes('set<')) {
      return {
        name: 'HashMap / Hashing',
        description: 'constant-time key-value lookup and element tracking'
      };
    } else if (lower.includes('queue') || lower.includes('deque')) {
      return {
        name: 'Queue / BFS',
        description: 'level-order traversal or sliding window queue tracking'
      };
    } else if (lower.includes('sort(') || lower.includes('arrays.sort')) {
      return {
        name: 'Sorting',
        description: 'ordered element positioning for optimal scanning'
      };
    } else if (lower.includes('left') && lower.includes('right') && (lower.includes('while') || lower.includes('for'))) {
      return {
        name: 'Two Pointers',
        description: 'converging boundary pointers'
      };
    } else if (/(?<!&)&(?!&)|(?<!\|)\|(?!\|)|\^|<<|>>/.test(lower) && !lower.includes('&&') && !lower.includes('||')) {
      return {
        name: 'Bit Manipulation',
        description: 'bitwise arithmetic and binary bit flags'
      };
    }
    return {
      name: 'Algorithmic Logic',
      description: 'sequential condition checking and optimal state traversal'
    };
  }

  private static estimateTimeComplexity(code: string): string {
    const lower = code.toLowerCase();
    const loopMatches = (code.match(/\b(for|while)\b/g) || []).length;
    if (loopMatches >= 2 && (lower.includes('for') || lower.includes('while'))) {
      return `O(n²)`;
    } else if (lower.includes('sort(') || lower.includes('arrays.sort')) {
      return `O(n log n)`;
    } else if (lower.includes('binary') || lower.includes('mid =')) {
      return `O(log n)`;
    }
    return `O(n)`;
  }

  private static estimateSpaceComplexity(code: string): string {
    const lower = code.toLowerCase();
    if (lower.includes('hashmap') || lower.includes('map<') || lower.includes('set<') || lower.includes('new int[')) {
      return `O(n)`;
    }
    return `O(1)`;
  }
}
