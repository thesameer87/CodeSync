import type { Submission } from './Submission';
import { ValidationError } from './Errors';

export class SubmissionValidator {
  static validate(submission: Partial<Submission>): asserts submission is Submission {
    if (!submission.id || submission.id.trim() === '') throw new ValidationError('Submission ID is required.');
    if (!submission.problemSlug || submission.problemSlug.trim() === '') throw new ValidationError('Problem slug is required.');
    if (!submission.problemTitle || submission.problemTitle.trim() === '') throw new ValidationError('Problem title is required.');
    if (!submission.language || submission.language.trim() === '') throw new ValidationError('Language is required.');
    if (!submission.code || submission.code.trim() === '') throw new ValidationError('Code is required.');
    if (!submission.platform || submission.platform.trim() === '') throw new ValidationError('Platform is required.');
  }
}
