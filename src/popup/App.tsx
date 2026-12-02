import React, { useEffect, useState } from 'react';
import { SettingsService } from '../core/settings/SettingsService';
import { SyncHistoryService } from '../core/history/SyncHistoryService';
import type { UserSettings } from '../core/domain/UserSettings';
import type { SyncContext } from '../core/engine/SyncContext';
import './index.css';

export const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [history, setHistory] = useState<SyncContext[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [userSettings, syncHistory] = await Promise.all([
        SettingsService.getSettings(),
        SyncHistoryService.getHistory()
      ]);
      setSettings(userSettings);
      setHistory(syncHistory);
      setLoading(false);
    }
    loadData();
  }, []);

  const openOptions = () => {
    if (chrome?.runtime?.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    }
  };

  const openRepo = () => {
    if (settings?.github.repository) {
      window.open(`https://github.com/${settings.github.repository}`, '_blank');
    }
  };

  if (loading || !settings) {
    return <div style={{ padding: '16px' }}>Loading...</div>;
  }

  const latestSync = history.length > 0 ? history[0] : null;
  const isSyncing = latestSync && latestSync.status !== 'COMPLETED' && latestSync.status !== 'FAILED';

  return (
    <main>
      <header className="header">
        <h1 className="header-title" style={{ margin: 0, fontSize: '16px' }}>
          <img src="/icons/icon32.png" alt="CodeSync" className="header-icon" />
          CodeSync
        </h1>
        <button className="settings-btn" onClick={openOptions} title="Settings" aria-label="Open Settings">⚙️</button>
      </header>

      <section className="content" aria-label="Dashboard Content">
        <div className="section">
          <h2 className="section-title" style={{ margin: '0 0 8px 0' }}>Today's Activity</h2>
          <div className="card" style={{ fontSize: '18px', fontWeight: 'bold' }}>
            {history.length} Solved Today
          </div>
        </div>

        <div className="section">
          <h2 className="section-title" style={{ margin: '0 0 8px 0' }}>System Status</h2>
          <div className="card">
            <div className="status-row">
              <span className="status-icon" aria-hidden="true">✓</span>
              <span>Repo: {settings.github.repository || 'Not Configured'}</span>
            </div>
            <div className="status-row">
              <span className="status-icon" aria-hidden="true">✓</span>
              <span>AI: {settings.ai.provider === 'gemini' ? 'Gemini' : 'OpenAI'} ({settings.ai.enabled ? 'Enabled' : 'Disabled'})</span>
            </div>
          </div>
        </div>

        <div className="section">
          <h2 className="section-title" style={{ margin: '0 0 8px 0' }}>Latest Sync</h2>
          <div className="card">
            {latestSync ? (
              <>
                <div style={{ fontWeight: '600', fontSize: '14px' }}>
                  {latestSync.submission.id} - {latestSync.submission.problemTitle}
                </div>
                <div className="sync-meta">
                  {latestSync.status === 'COMPLETED' ? '🟢' : isSyncing ? '⏳' : '🔴'} {latestSync.submission.difficulty} • {latestSync.submission.language} • {latestSync.status}
                </div>
              </>
            ) : (
              <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                You haven't synced any solutions yet. Solve a problem on LeetCode!
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <button className="btn-full" onClick={openRepo} aria-label="Open Repository">
          Open Repository
        </button>
      </footer>
    </main>
  );
};
