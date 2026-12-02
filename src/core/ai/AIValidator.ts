import { Logger } from '../utils/Logger';

const CONTEXT = 'AIValidator';

export class AIValidator {
  static sanitizeAndValidate(rawOutput: string): string {
    if (!rawOutput || rawOutput.trim().length === 0) {
      Logger.warn(CONTEXT, 'AI Output was completely empty.');
      throw new Error('Empty AI output');
    }

    let sanitized = rawOutput.trim();

    // 1. Clean up conversational filler and markdown blocks
    sanitized = sanitized.replace(/^Here is the explanation.*?(\n)+/is, '');
    sanitized = sanitized.replace(/^Sure.*?(\n)+/is, '');
    
    // Strip markdown formatting if the model wraps the whole response in it
    sanitized = sanitized.replace(/^```markdown\s*/i, '');
    sanitized = sanitized.replace(/^```\s*/i, '');
    sanitized = sanitized.replace(/```\s*$/, '');
    sanitized = sanitized.trim();

    // 2. Reject out-of-bounds sections
    if (/^#\s+/m.test(sanitized)) {
      throw new Error('Structural Violation: AI Output contains a H1 title block (#). The title is owned by ReadmeBuilder.');
    }
    if (/^##\s+🔗 Problem/m.test(sanitized)) {
      throw new Error('Structural Violation: AI Output contains "## 🔗 Problem". The problem link is owned by CommitBuilder.');
    }

    // 3. Define mandatory sections in order
    const mandatorySections = [
      '## 🧠 Approach',
      '## 💡 How to Think About the Problem',
      '## 🔍 Algorithm',
      '## 🧩 Understanding the Code',
      '## 🧠 Why This Works',
      '## ⏱️ Time Complexity',
      '## 💾 Space Complexity',
      '## 📌 Key Takeaways'
    ];

    let lastIndex = -1;
    for (const section of mandatorySections) {
      const idx = sanitized.indexOf(section);
      if (idx === -1) {
        throw new Error(`Structural Violation: Missing mandatory section "${section}"`);
      }
      if (idx < lastIndex) {
        throw new Error(`Structural Violation: Incorrect section order. "${section}" appeared out of order.`);
      }
      lastIndex = idx;
    }

    // 4. Check for duplicate canonical sections
    for (const section of mandatorySections) {
      const firstIdx = sanitized.indexOf(section);
      const secondIdx = sanitized.indexOf(section, firstIdx + 1);
      if (secondIdx !== -1) {
        throw new Error(`Structural Violation: Duplicate section "${section}" found.`);
      }
    }

    // 5. Enforce mandatory internal structure for specific sections
    // "## 🧠 Approach" must have "### Core Idea" and "### Why This Approach?"
    this.assertSubSection(sanitized, '## 🧠 Approach', '### Core Idea');
    this.assertSubSection(sanitized, '## 🧠 Approach', '### Why This Approach?');

    // "## 💡 How to Think About the Problem" must have Step 1 to 5
    this.assertSubSection(sanitized, '## 💡 How to Think About the Problem', '### Step 1');
    this.assertSubSection(sanitized, '## 💡 How to Think About the Problem', '### Step 2');
    this.assertSubSection(sanitized, '## 💡 How to Think About the Problem', '### Step 3');
    this.assertSubSection(sanitized, '## 💡 How to Think About the Problem', '### Step 4');
    this.assertSubSection(sanitized, '## 💡 How to Think About the Problem', '### Step 5');

    // "## 🔍 Algorithm" -> "### Important Implementation Details"
    this.assertSubSection(sanitized, '## 🔍 Algorithm', '### Important Implementation Details');

    // "## 🧠 Why This Works" -> "### Key Invariant"
    this.assertSubSection(sanitized, '## 🧠 Why This Works', '### Key Invariant');

    // "## ⏱️ Time Complexity" -> "### Why?"
    this.assertSubSection(sanitized, '## ⏱️ Time Complexity', '### Why?');

    // "## 📌 Key Takeaways" -> "### Remember"
    this.assertSubSection(sanitized, '## 📌 Key Takeaways', '### Remember');

    // 6. Conditional section: ## 🔄 Alternative Approach
    const altIdx = sanitized.indexOf('## 🔄 Alternative Approach');
    if (altIdx !== -1) {
      this.assertSubSection(sanitized, '## 🔄 Alternative Approach', '### Alternative Idea');
      this.assertSubSection(sanitized, '## 🔄 Alternative Approach', '### Complexity');
      this.assertSubSection(sanitized, '## 🔄 Alternative Approach', '### Comparison');
    }

    // 7. Conditional section: ### DP Explanation (must be under Why This Works)
    const dpIdx = sanitized.indexOf('### DP Explanation');
    if (dpIdx !== -1) {
      const whyIdx = sanitized.indexOf('## 🧠 Why This Works');
      const timeIdx = sanitized.indexOf('## ⏱️ Time Complexity');
      if (dpIdx < whyIdx || (timeIdx !== -1 && dpIdx > timeIdx)) {
        throw new Error('Structural Violation: "### DP Explanation" must be inside "## 🧠 Why This Works".');
      }
    }

    // 8. Prevent Unidentified Top-Level Sections (## )
    const allTopLevelSections = [
      ...mandatorySections,
      '## 🔄 Alternative Approach'
    ];
    
    // Using a regex to find all `## [Text]` at the start of a line
    const topLevelMatches = sanitized.match(/^##\s+.+$/gm) || [];
    for (const match of topLevelMatches) {
      if (!allTopLevelSections.some(sec => match.trim() === sec)) {
        throw new Error(`Structural Violation: Unknown or hallucinatory top-level section found: "${match.trim()}"`);
      }
    }

    return sanitized;
  }

  private static assertSubSection(content: string, parentSection: string, subSection: string): void {
    const parentIdx = content.indexOf(parentSection);
    if (parentIdx === -1) return; // Parent missing, should be caught by earlier checks if mandatory

    const subIdx = content.indexOf(subSection, parentIdx);
    if (subIdx === -1) {
      throw new Error(`Structural Violation: Missing internal subsection "${subSection}" under "${parentSection}"`);
    }

    // Ensure it doesn't appear after the NEXT top level section
    const nextTopLevelMatch = /^##\s+.+$/gm;
    nextTopLevelMatch.lastIndex = parentIdx + parentSection.length;
    const nextTopMatch = nextTopLevelMatch.exec(content);
    
    if (nextTopMatch && subIdx > nextTopMatch.index) {
        throw new Error(`Structural Violation: "${subSection}" must be inside "${parentSection}", not after another top-level section.`);
    }
  }
}
