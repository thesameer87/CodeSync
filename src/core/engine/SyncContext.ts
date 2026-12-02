import type { Submission } from '../domain/Submission';
import type { CodeSyncError } from '../domain/Errors';

export type SyncStatus = 
  | 'PENDING' 
  | 'GENERATING_README' 
  | 'GENERATING_AI' 
  | 'PREPARING_COMMIT' 
  | 'UPLOADING' 
  | 'COMPLETED' 
  | 'FAILED' 
  | 'CANCELLED';

export interface FileBlob {
  path: string;
  content: string;
  encoding: 'utf-8' | 'base64';
}

export interface CommitPayload {
  files: FileBlob[];
  message: string;
  branch: string;
}

export interface SyncContext {
  id: string;
  submission: Readonly<Submission>;
  status: SyncStatus;
  retryCount: number;
  error?: CodeSyncError;
  artifacts?: {
    readmeContent?: string;
    aiExplanation?: string;
    commitPayload?: CommitPayload;
  };
  timestamps: {
    startedAt: number;
    completedAt?: number;
  };
}
