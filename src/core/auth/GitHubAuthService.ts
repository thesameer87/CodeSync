import { Logger } from '../utils/Logger';

const CONTEXT = 'GitHubAuthService';

export interface GitHubUserInfo {
  login: string;
  name: string | null;
  avatar_url: string;
}

export interface RepositoryPermissions {
  admin: boolean;
  push: boolean;
  pull: boolean;
}

export interface RepositoryInfo {
  full_name: string;
  private: boolean;
  permissions: RepositoryPermissions;
}

export interface PATVerificationResult {
  user: GitHubUserInfo;
  repository: RepositoryInfo;
}

export class GitHubAuthService {
  /**
   * Verifies a GitHub PAT by calling GET /user.
   * Returns the authenticated GitHub user's public info.
   * Never logs the token itself.
   */
  static async verifyToken(token: string): Promise<GitHubUserInfo> {
    Logger.info(CONTEXT, 'Verifying GitHub Personal Access Token...');
    const response = await fetch('https://api.github.com/user', {
      method: 'GET',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });

    if (response.status === 401) {
      Logger.warn(CONTEXT, 'GitHub authentication failed: invalid or expired token.');
      throw new Error('Invalid or expired Personal Access Token.');
    }

    if (!response.ok) {
      Logger.warn(CONTEXT, `GitHub API returned status: ${response.status}`);
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    Logger.info(CONTEXT, `GitHub authentication successful. User identified.`);
    return {
      login: data.login,
      name: data.name ?? null,
      avatar_url: data.avatar_url
    };
  }

  /**
   * Verifies that the authenticated user has push-level access to the target repository.
   * Uses GET /repos/{owner}/{repo} and inspects the returned permissions object.
   * Does NOT perform a dummy commit to test permissions.
   * Never logs the token itself.
   */
  static async verifyRepositoryAccess(token: string, repoFullName: string): Promise<RepositoryInfo> {
    Logger.info(CONTEXT, `Verifying repository access for: ${repoFullName}`);
    const response = await fetch(`https://api.github.com/repos/${repoFullName}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });

    if (response.status === 404) {
      Logger.warn(CONTEXT, `Repository not found or inaccessible: ${repoFullName}`);
      throw new Error(`Repository not found or inaccessible: ${repoFullName}`);
    }

    if (!response.ok) {
      Logger.warn(CONTEXT, `GitHub API returned status ${response.status} for repository check.`);
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    const permissions: RepositoryPermissions = {
      admin: data.permissions?.admin === true,
      push: data.permissions?.push === true,
      pull: data.permissions?.pull === true
    };

    if (!permissions.push) {
      Logger.warn(CONTEXT, `Insufficient permissions for repository: ${repoFullName}. Write access required.`);
      throw new Error(
        `Your PAT does not have write (push) access to ${repoFullName}. ` +
        `Please ensure the token has "Contents: Read and Write" permission.`
      );
    }

    Logger.info(CONTEXT, `Repository access verified successfully for: ${repoFullName}`);
    return {
      full_name: data.full_name,
      private: data.private,
      permissions
    };
  }

  /**
   * Convenience method: verifies token AND repository access in sequence.
   * Settings should only be persisted if this resolves without throwing.
   */
  static async verifyAll(token: string, repoFullName: string): Promise<PATVerificationResult> {
    const user = await GitHubAuthService.verifyToken(token);
    const repository = await GitHubAuthService.verifyRepositoryAccess(token, repoFullName);
    return { user, repository };
  }
}
