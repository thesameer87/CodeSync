import type { PipelineStep } from '../PipelineStep';
import type { SyncContext } from '../SyncContext';
import { Logger } from '../../utils/Logger';
import { CommitBuilder } from '../../domain/CommitBuilder';
import { GitHubAdapter } from '../../../adapters/github/GitHubAdapter';
import { GitHubCredentialProvider } from '../../auth/GitHubCredentialProvider';
import { ProviderUnavailableError } from '../../domain/Errors';

const CONTEXT = 'GitHubStep';

export class GitHubStep implements PipelineStep {

  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing GitHubStep for ${context.id}`);
    Logger.info(CONTEXT, `[sync:${context.id}] GITHUB_STARTED`);
    const startTime = Date.now();

    const payload = CommitBuilder.build(
      context.submission,
      context.artifacts?.readmeContent,
      context.artifacts?.aiExplanation
    );

    try {
      // PAT is fetched and bound inside createAdapter — it never enters SyncContext.
      const adapter = await GitHubCredentialProvider.createAdapter(
        (token, repo) => new GitHubAdapter(token, repo)
      );

      const result = await adapter.commit(payload);
      Logger.info(CONTEXT, `[sync:${context.id}] GITHUB_COMPLETED elapsed=${Date.now() - startTime}ms`);
      Logger.info(CONTEXT, `Commit uploaded successfully: ${result.commitSha}`);

      return {
        ...context,
        status: 'UPLOADING',
        artifacts: {
          ...context.artifacts,
          commitPayload: payload
        }
      };
    } catch (error) {
      Logger.error(CONTEXT, `Upload failed`, error);
      return {
        ...context,
        status: 'FAILED',
        error: error instanceof Error
          ? new ProviderUnavailableError(error.message)
          : new ProviderUnavailableError('Unknown error')
      };
    }
  }
}
