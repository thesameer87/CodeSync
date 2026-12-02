import type { Submission } from './Submission';
import type { CommitPayload, FileBlob } from '../engine/SyncContext';

export class CommitBuilder {
  static build(submission: Readonly<Submission>, readmeContent?: string, aiExplanation?: string): CommitPayload {
    const files: FileBlob[] = [];
    
    // Determine language extension
    const ext = this.getExtension(submission.language);
    const basePath = `${submission.problemSlug}/`;

    // Code File
    files.push({
      path: `${basePath}Solution${ext}`,
      content: submission.code,
      encoding: 'utf-8'
    });

    const cleanUrlSlug = submission.problemSlug.replace(/^\d+-/, '');

    // Deterministic Header from ReadmeBuilder
    let finalReadme = readmeContent || `# ${submission.problemTitle}\n\n**Difficulty:** ${submission.difficulty}  \n**Language:** ${submission.language}\n\n---\n\n`;
    
    // Append AI explanation directly (without extra wrapper headers)
    if (aiExplanation && aiExplanation.trim().length > 0) {
      finalReadme += `${aiExplanation.trim()}\n\n`;
    }
    
    // Deterministic Footer matching exact template
    finalReadme += `---\n\n## 🔗 Problem\n\n[LeetCode Problem](https://leetcode.com/problems/${cleanUrlSlug}/)\n`;

    files.push({
      path: `${basePath}README.md`,
      content: finalReadme,
      encoding: 'utf-8'
    });

    return {
      files,
      message: `CodeSync: Add solution for ${submission.problemTitle}`,
      branch: 'main'
    };
  }

  private static getExtension(language: string): string {
    const lang = language.toLowerCase().trim();
    const map: Record<string, string> = {
      'c': '.c',
      'c++': '.cpp',
      'cpp': '.cpp',
      'c#': '.cs',
      'csharp': '.cs',
      'dart': '.dart',
      'elixir': '.ex',
      'erlang': '.erl',
      'go': '.go',
      'golang': '.go',
      'java': '.java',
      'javascript': '.js',
      'js': '.js',
      'kotlin': '.kt',
      'mysql': '.sql',
      'ms sql server': '.sql',
      'oracle': '.sql',
      'pandas': '.py',
      'php': '.php',
      'python': '.py',
      'python3': '.py',
      'racket': '.rkt',
      'ruby': '.rb',
      'rust': '.rs',
      'scala': '.scala',
      'swift': '.swift',
      'typescript': '.ts',
      'ts': '.ts'
    };
    return map[lang] || '.txt';
  }
}
