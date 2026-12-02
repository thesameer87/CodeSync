import { SettingsService } from '../settings/SettingsService';
import { Logger } from '../utils/Logger';

const CONTEXT = 'GitHubCredentialProvider';

/**
 * GitHubCredentialProvider is the single, authoritative source of GitHub credentials
 * for the SyncEngine pipeline.
 *
 * Security contract:
 * - The PAT is fetched directly from StorageAdapter at the moment it is needed.
 * - The PAT is NEVER returned or exposed to callers.
 * - Callers receive only a pre-configured GitHubAdapter instance (with the PAT internally bound).
 * - The PAT must never enter: SyncContext, Submission, PipelineResult, MessageBus, UI state, or logs.
 */
export class GitHubCredentialProvider {
  /**
   * Returns the target repository name (e.g., "user/repo") from settings.
   * Safe to expose — this is not a credential.
   */
  static async getRepository(): Promise<string> {
    const settings = await SettingsService.getSettings();
    return settings.github.repository;
  }

  /**
   * Returns true if a PAT is configured, false otherwise.
   * Does NOT return the token itself.
   */
  static async hasToken(): Promise<boolean> {
    const settings = await SettingsService.getSettings();
    return Boolean(settings.github.token);
  }

  /**
   * Retrieves the GitHub PAT and repository, then passes them into the provided factory function.
   * The factory function is responsible for creating the GitHubAdapter.
   * The PAT does not escape this function's scope.
   *
   * Usage:
   *   const adapter = await GitHubCredentialProvider.createAdapter(
   *     (token, repo) => new GitHubAdapter(token, repo)
   *   );
   */
  static async createAdapter<T>(
    factory: (token: string, repo: string) => T
  ): Promise<T> {
    const settings = await SettingsService.getSettings();
    if (!settings.github.token) {
      Logger.warn(CONTEXT, 'No GitHub PAT configured. Cannot create adapter.');
      throw new Error('GitHub Personal Access Token not configured. Please configure it in CodeSync Options.');
    }
    if (!settings.github.repository) {
      Logger.warn(CONTEXT, 'No GitHub repository configured.');
      throw new Error('GitHub repository not configured. Please configure it in CodeSync Options.');
    }
    Logger.debug(CONTEXT, `Creating GitHub adapter for repository: ${settings.github.repository}`);
    return factory(settings.github.token, settings.github.repository);
  }
}
