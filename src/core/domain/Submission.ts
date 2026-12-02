export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface SubmissionData {
  id: string;
  problemId?: string;
  problemSlug: string;
  problemTitle: string;
  problemContent?: string;
  difficulty: Difficulty;
  language: string;
  code: string;
  runtime: string;
  memory: string;
  platform: string;
  timestamp: number;
}

export type Submission = Readonly<SubmissionData>;
