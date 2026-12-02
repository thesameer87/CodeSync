import { Logger } from '../../core/utils/Logger';
import type { CommitPayload } from '../../core/engine/SyncContext';
import type { GitHubResult } from './types';
import { ProviderUnavailableError } from '../../core/domain/Errors';
import { fetchWithTimeout } from '../../core/utils/fetchWithTimeout';

const CONTEXT = 'GitHubAdapter';

/**
 * Encodes a UTF-8 string to base64, handling Unicode characters correctly.
 * This is the same technique LeetHub uses:
 *   btoa(unescape(encodeURIComponent(data)))
 */
function encodeToBase64(data: string): string {
  return btoa(unescape(encodeURIComponent(data)));
}

/**
 * GitHubAdapter uses the GitHub Contents API (PUT /repos/{owner}/{repo}/contents/{path})
 * to upload files. This is the same proven approach used by LeetHub.
 *
 * Why Contents API instead of Git Database API (trees/blobs/commits)?
 * - Contents API works on completely empty repositories (no initial commit needed).
 * - Contents API is simpler: one PUT request per file.
 * - Contents API automatically creates commits.
 * - It is battle-tested across millions of LeetHub users.
 */
export class GitHubAdapter {
  private readonly token: string;
  private readonly repo: string;

  constructor(token: string, repo: string) {
    this.token = token;
    this.repo = repo;
  }

  /**
   * Get the SHA of an existing file (needed to update it).
   * Returns null if the file doesn't exist yet.
   */
  private async getFileSha(path: string): Promise<string | null> {
    const url = `https://api.github.com/repos/${this.repo}/contents/${path}`;
    try {
      const response = await fetchWithTimeout(url, {
        method: 'GET',
        headers: {
          'Authorization': `token ${this.token}`,
          'Accept': 'application/vnd.github.v3+json',
        },
        timeout: 15000
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null; // File doesn't exist yet
        }
        throw new Error(`GitHub API error (${response.status})`);
      }

      const data = await response.json() as { sha: string };
      return data.sha;
    } catch {
      return null; // If anything fails, treat as new file
    }
  }

  /**
   * Upload a single file using the Contents API.
   * This is the exact same approach LeetHub uses (PUT /contents/{path}).
   * Works on both empty and non-empty repositories.
   */
  private async uploadFile(
    path: string,
    content: string,
    message: string,
    sha: string | null
  ): Promise<{ sha: string; commitSha: string }> {
    const url = `https://api.github.com/repos/${this.repo}/contents/${path}`;

    const body: Record<string, string> = {
      message,
      content, // must be base64 encoded
    };

    // If file already exists, we must provide the SHA to update it
    if (sha) {
      body.sha = sha;
    }

    const response = await fetchWithTimeout(url, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${this.token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      timeout: 15000
    });

    if (!response.ok) {
      const errorText = await response.text();

      // Handle 409 conflict (stale SHA) — re-fetch SHA and retry once
      if (response.status === 409) {
        Logger.warn(CONTEXT, `409 Conflict for ${path}. Re-fetching SHA and retrying...`);
        const freshSha = await this.getFileSha(path);
        return this.uploadFile(path, content, message, freshSha);
      }

      throw new Error(`GitHub API error (${response.status}): ${errorText}`);
    }

    const result = await response.json() as {
      content: { sha: string };
      commit: { sha: string };
    };

    Logger.info(CONTEXT, `Successfully uploaded ${path}`);
    return {
      sha: result.content.sha,
      commitSha: result.commit.sha,
    };
  }

  /**
   * Commit all files in the payload using the Contents API.
   * Each file is uploaded individually via PUT /contents/{path}.
   * This matches LeetHub's proven upload strategy.
   */
  async commit(payload: CommitPayload): Promise<GitHubResult> {
    const overallStartTime = Date.now();
    Logger.info(CONTEXT, `Starting upload of ${payload.files.length} files to ${this.repo}`);

    try {
      let lastCommitSha = '';

      for (const file of payload.files) {
        if (Date.now() - overallStartTime > 90000) {
          throw new ProviderUnavailableError('GitHub operation exceeded maximum budget of 90 seconds');
        }

        const fileStart = Date.now();

        // 1. Check if the file already exists (get its SHA)
        const existingSha = await this.getFileSha(file.path);

        // 2. Encode content to base64
        const base64Content = file.encoding === 'base64'
          ? file.content  // already base64
          : encodeToBase64(file.content);

        // 3. Upload via Contents API (PUT)
        const result = await this.uploadFile(
          file.path,
          base64Content,
          payload.message,
          existingSha
        );

        lastCommitSha = result.commitSha;
        Logger.info(CONTEXT, `Uploaded ${file.path} in ${Date.now() - fileStart}ms`);
      }

      const totalElapsed = Date.now() - overallStartTime;
      Logger.info(CONTEXT, `All files uploaded successfully (Total: ${totalElapsed}ms)`);

      return {
        commitSha: lastCommitSha,
        treeSha: lastCommitSha, // Contents API doesn't expose tree SHA separately
        url: `https://github.com/${this.repo}/commit/${lastCommitSha}`
      };

    } catch (error) {
      const elapsed = Date.now() - overallStartTime;
      Logger.error(CONTEXT, `Upload failed after ${elapsed}ms`, error);
      throw error instanceof ProviderUnavailableError
        ? error
        : new ProviderUnavailableError(error instanceof Error ? error.message : 'GitHub upload failed');
    }
  }
}
