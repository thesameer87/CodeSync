import React, { useEffect, useState } from 'react';
import { SettingsService } from '../core/settings/SettingsService';
import type { UserSettings } from '../core/domain/UserSettings';
import { GitHubAuthService } from '../core/auth/GitHubAuthService';
import type { GitHubUserInfo } from '../core/auth/GitHubAuthService';

type Tab = 'github' | 'ai' | 'notifications';

/** Auth state is derived from verified settings, never raw token values */
interface AuthStatus {
  state: 'idle' | 'verifying' | 'connected' | 'failed';
  user?: GitHubUserInfo;
  message?: string;
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('github');
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // PAT and repo stored in component state only until Save & Verify succeeds
  const [patDraft, setPatDraft] = useState('');
  const [repoDraft, setRepoDraft] = useState('');
  const [authStatus, setAuthStatus] = useState<AuthStatus>({ state: 'idle' });

  useEffect(() => {
    SettingsService.getSettings().then((loaded) => {
      setSettings(loaded);
      // Pre-populate repo draft from persisted settings
      setRepoDraft(loaded.github.repository ?? '');
      // If a token exists in storage, show connected state without re-displaying the token
      if (loaded.github.token) {
        setAuthStatus({ state: 'connected' });
      }
    });
  }, []);

  /** Save & Verify: verify PAT and repo, THEN persist — never save invalid config */
  const handleSaveAndVerify = async () => {
    if (!patDraft.trim()) {
      setAuthStatus({ state: 'failed', message: 'Please enter a Personal Access Token.' });
      return;
    }
    if (!repoDraft.trim()) {
      setAuthStatus({ state: 'failed', message: 'Please enter a repository (e.g., username/leetcode).' });
      return;
    }

    setAuthStatus({ state: 'verifying' });

    try {
      // Phase 1: Verify PAT identity
      const user = await GitHubAuthService.verifyToken(patDraft);
      // Phase 2: Verify repository permissions
      await GitHubAuthService.verifyRepositoryAccess(patDraft, repoDraft.trim());

      // ONLY AFTER BOTH PASS: persist the verified configuration
      await SettingsService.updateSettings({
        github: {
          token: patDraft,
          repository: repoDraft.trim()
        }
      });

      // Clear the draft PAT from component state — never hold it in memory longer than needed
      setPatDraft('');
      setRepoDraft(repoDraft.trim());

      // Reload settings so the rest of the page reflects the saved state
      const refreshed = await SettingsService.getSettings();
      setSettings(refreshed);

      setAuthStatus({ state: 'connected', user });
    } catch (e: unknown) {
      setAuthStatus({
        state: 'failed',
        message: e instanceof Error ? e.message : 'Verification failed.'
      });
      // Do NOT save settings — leave existing valid config untouched
    }
  };

  /** Clear saved GitHub credentials entirely */
  const handleDisconnect = async () => {
    await SettingsService.updateSettings({
      github: { token: '', repository: '' }
    });
    const refreshed = await SettingsService.getSettings();
    setSettings(refreshed);
    setPatDraft('');
    setRepoDraft('');
    setAuthStatus({ state: 'idle' });
  };

  const handleSaveNonGitHub = async () => {
    if (!settings) return;
    setIsSaving(true);
    await SettingsService.updateSettings({ ai: settings.ai, notifications: settings.notifications });
    setTimeout(() => setIsSaving(false), 500);
  };

  if (!settings) {
    return <div>Loading settings...</div>;
  }

  return (
    <>
      <div className="sidebar">
        <div
          className={`sidebar-item ${activeTab === 'github' ? 'active' : ''}`}
          onClick={() => setActiveTab('github')}
        >
          GitHub
        </div>
        <div
          className={`sidebar-item ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
        >
          AI Config
        </div>
        <div
          className={`sidebar-item ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          Notifications
        </div>
      </div>

      <div className="content">
        {activeTab === 'github' && (
          <div>
            <h2>GitHub</h2>
            <p>Connect CodeSync to your GitHub repository using a Fine-Grained Personal Access Token.</p>

            {/* Authentication Status */}
            {authStatus.state === 'connected' && (
              <div style={{ padding: '16px', backgroundColor: '#064e3b', borderRadius: '8px', border: '1px solid #059669', marginBottom: '24px' }}>
                <p style={{ margin: '0 0 4px 0', color: '#34d399', fontWeight: 700 }}>🟢 Connected</p>
                {authStatus.user && (
                  <p style={{ margin: '0 0 4px 0', color: '#a7f3d0', fontSize: '14px' }}>
                    Authenticated as <strong>{authStatus.user.login}</strong>
                    {authStatus.user.name ? ` (${authStatus.user.name})` : ''}
                  </p>
                )}
                <p style={{ margin: '0 0 12px 0', color: '#a7f3d0', fontSize: '14px' }}>
                  Repository: <strong>{settings.github.repository || repoDraft}</strong>
                </p>
                <button
                  id="github-disconnect-btn"
                  onClick={handleDisconnect}
                  style={{ padding: '6px 14px', background: 'transparent', border: '1px solid #34d399', color: '#34d399', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}
                >
                  Disconnect
                </button>
              </div>
            )}

            {authStatus.state === 'failed' && (
              <div style={{ padding: '12px 16px', backgroundColor: '#450a0a', borderRadius: '8px', border: '1px solid #b91c1c', marginBottom: '16px' }}>
                <p style={{ margin: 0, color: '#fca5a5', fontSize: '14px' }}>
                  🔴 {authStatus.message ?? 'Authentication failed.'}
                </p>
              </div>
            )}

            {/* PAT + Repo input — always visible unless connected */}
            {authStatus.state !== 'connected' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="github-pat-input">Personal Access Token</label>
                  <input
                    id="github-pat-input"
                    type="password"
                    className="form-input"
                    value={patDraft}
                    onChange={(e) => setPatDraft(e.target.value)}
                    placeholder="github_pat_..."
                    disabled={authStatus.state === 'verifying'}
                    autoComplete="new-password"
                  />
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                    Create a Fine-Grained PAT in GitHub → Settings → Developer Settings → Personal Access Tokens.
                    Grant <strong>Contents: Read and Write</strong> on your target repository only.
                  </p>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="github-repo-input">Repository</label>
                  <input
                    id="github-repo-input"
                    type="text"
                    className="form-input"
                    value={repoDraft}
                    onChange={(e) => setRepoDraft(e.target.value)}
                    placeholder="username/leetcode"
                    disabled={authStatus.state === 'verifying'}
                  />
                </div>

                <button
                  id="github-save-verify-btn"
                  className="btn btn-primary"
                  onClick={handleSaveAndVerify}
                  disabled={authStatus.state === 'verifying' || !patDraft.trim() || !repoDraft.trim()}
                  style={{ marginTop: '8px' }}
                >
                  {authStatus.state === 'verifying' ? '⏳ Verifying...' : 'Save & Verify'}
                </button>
              </>
            )}
          </div>
        )}

        {activeTab === 'ai' && (
          <div>
            <h2>AI Enhancer</h2>
            <p>Enable AI to automatically generate time and space complexity explanations for your code.</p>
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="ai-enabled-checkbox"
                checked={settings.ai.enabled}
                onChange={(e) => setSettings({
                  ...settings,
                  ai: { ...settings.ai, enabled: e.target.checked }
                })}
              />
              <label className="form-label" htmlFor="ai-enabled-checkbox" style={{ marginBottom: 0 }}>Enable AI Explanations</label>
            </div>

            {settings.ai.enabled && (
              <>
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label className="form-label" htmlFor="ai-provider-select">Provider</label>
                  <select
                    id="ai-provider-select"
                    className="form-input"
                    value={settings.ai.provider}
                    onChange={(e) => setSettings({
                      ...settings,
                      ai: { ...settings.ai, provider: e.target.value as 'gemini' | 'openai' }
                    })}
                  >
                    <option value="gemini">Google Gemini</option>
                    <option value="openai">OpenAI</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ai-key-input">API Key</label>
                  <input
                    id="ai-key-input"
                    type="password"
                    className="form-input"
                    value={settings.ai.token}
                    onChange={(e) => setSettings({
                      ...settings,
                      ai: { ...settings.ai, token: e.target.value }
                    })}
                    autoComplete="new-password"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div>
            <h2>Notifications</h2>
            <p>Configure when CodeSync should alert you.</p>
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="notify-success-checkbox"
                checked={settings.notifications.onSuccess}
                onChange={(e) => setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, onSuccess: e.target.checked }
                })}
              />
              <label className="form-label" htmlFor="notify-success-checkbox" style={{ marginBottom: 0 }}>Show Success Notifications</label>
            </div>
            <div className="checkbox-group">
              <input
                type="checkbox"
                id="notify-failure-checkbox"
                checked={settings.notifications.onFailure}
                onChange={(e) => setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, onFailure: e.target.checked }
                })}
              />
              <label className="form-label" htmlFor="notify-failure-checkbox" style={{ marginBottom: 0 }}>Show Failure Alerts</label>
            </div>
          </div>
        )}

        {/* Save Changes button only shown for non-GitHub tabs */}
        {activeTab !== 'github' && (
          <div className="actions-footer">
            <button
              id="save-changes-btn"
              className="btn btn-primary"
              onClick={handleSaveNonGitHub}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        )}
      </div>
    </>
  );
};
