import type { Submission } from './Submission';

export class ReadmeBuilder {
  static build(submission: Readonly<Submission>): string {
    const cleanTitle = submission.problemTitle.replace(/^\d+\.\s*/, '');
    const problemId = submission.problemId ? `${submission.problemId}` : '';
    const titleHeader = problemId ? `# ${problemId}. ${cleanTitle}` : `# ${cleanTitle}`;

    let readme = `${titleHeader}\n\n`;
    readme += `**Difficulty:** ${submission.difficulty}  \n`;
    readme += `**Language:** ${submission.language}\n\n`;
    readme += `---\n\n`;

    return readme;
  }
}
