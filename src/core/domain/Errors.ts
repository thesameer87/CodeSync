export class CodeSyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CodeSyncError';
  }
}

export class SubmissionExtractionError extends CodeSyncError {
  constructor(message: string) {
    super(message);
    this.name = 'SubmissionExtractionError';
  }
}

export class ProviderUnavailableError extends CodeSyncError {
  constructor(message: string) {
    super(message);
    this.name = 'ProviderUnavailableError';
  }
}

export class ValidationError extends CodeSyncError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
