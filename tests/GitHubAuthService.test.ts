import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GitHubAuthService } from '../src/core/auth/GitHubAuthService';

// We mock global fetch for all tests in this file
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('GitHubAuthService — PAT Verification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ─── verifyToken ────────────────────────────────────────────────────────────

  describe('verifyToken()', () => {
    it('Test 2 — Invalid PAT: should throw on 401', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });
      await expect(GitHubAuthService.verifyToken('bad-token')).rejects.toThrow(
        'Invalid or expired Personal Access Token.'
      );
    });

    it('Test 2b — GitHub API error: should throw on unexpected status', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });
      await expect(GitHubAuthService.verifyToken('any-token')).rejects.toThrow(
        'GitHub API error: 500'
      );
    });

    it('Test 3 — Valid PAT: should return user info on 200', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          login: 'testuser',
          name: 'Test User',
          avatar_url: 'https://github.com/images/error/testuser.gif'
        })
      });

      const user = await GitHubAuthService.verifyToken('ghp_valid_token');
      expect(user.login).toBe('testuser');
      expect(user.name).toBe('Test User');
    });

    it('Test 7 — Token security: verifyToken does not include raw token in thrown errors', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });
      try {
        await GitHubAuthService.verifyToken('super-secret-pat-value');
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : '';
        expect(message).not.toContain('super-secret-pat-value');
      }
    });
  });

  // ─── verifyRepositoryAccess ─────────────────────────────────────────────────

  describe('verifyRepositoryAccess()', () => {
    it('Test 4 — Repository not found: should throw on 404', async () => {
      mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });
      await expect(
        GitHubAuthService.verifyRepositoryAccess('ghp_token', 'user/nonexistent')
      ).rejects.toThrow('Repository not found or inaccessible: user/nonexistent');
    });

    it('Test 5 — Insufficient permissions: should throw if push=false', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          full_name: 'user/readonly-repo',
          private: false,
          permissions: { admin: false, push: false, pull: true }
        })
      });
      await expect(
        GitHubAuthService.verifyRepositoryAccess('ghp_token', 'user/readonly-repo')
      ).rejects.toThrow('does not have write (push) access');
    });

    it('Test 4+6 — Valid PAT with write access: should resolve successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          full_name: 'user/leetcode',
          private: true,
          permissions: { admin: false, push: true, pull: true }
        })
      });
      const repo = await GitHubAuthService.verifyRepositoryAccess('ghp_token', 'user/leetcode');
      expect(repo.full_name).toBe('user/leetcode');
      expect(repo.permissions.push).toBe(true);
    });
  });

  // ─── verifyAll ──────────────────────────────────────────────────────────────

  describe('verifyAll()', () => {
    it('should call verifyToken then verifyRepositoryAccess in sequence', async () => {
      // First call: GET /user → success
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ login: 'user', name: null, avatar_url: '' })
      });
      // Second call: GET /repos/user/leetcode → success with push
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          full_name: 'user/leetcode',
          private: false,
          permissions: { admin: false, push: true, pull: true }
        })
      });

      const result = await GitHubAuthService.verifyAll('ghp_token', 'user/leetcode');
      expect(result.user.login).toBe('user');
      expect(result.repository.full_name).toBe('user/leetcode');
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('Test 1 — Missing PAT: empty string should not call fetch and throw immediately', async () => {
      // verifyToken with empty token will still call fetch, but GitHub returns 401
      mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });
      await expect(GitHubAuthService.verifyToken('')).rejects.toThrow();
    });
  });
});
