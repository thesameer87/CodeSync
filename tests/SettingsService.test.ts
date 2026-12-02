import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SettingsService } from '../src/core/settings/SettingsService';
import { StorageAdapter } from '../src/core/storage/StorageAdapter';

vi.mock('../src/core/storage/StorageAdapter', () => ({
  StorageAdapter: {
    get: vi.fn(),
    set: vi.fn()
  }
}));

describe('SettingsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return default settings if storage is empty', async () => {
    vi.mocked(StorageAdapter.get).mockResolvedValue(null);
    const settings = await SettingsService.getSettings();
    
    expect(settings.github.token).toBe('');
    expect(settings.ai.enabled).toBe(true);
    expect(settings.ai.provider).toBe('gemini');
    expect(settings.notifications.onSuccess).toBe(true);
  });

  it('should deep merge stored settings with defaults', async () => {
    const partialStored = {
      github: { token: 'mock-token' },
      // AI section missing entirely
      notifications: { onSuccess: false }
    };
    
    vi.mocked(StorageAdapter.get).mockResolvedValue(partialStored);
    const settings = await SettingsService.getSettings();
    
    // Stored values
    expect(settings.github.token).toBe('mock-token');
    expect(settings.notifications.onSuccess).toBe(false);
    
    // Default merged values
    expect(settings.github.repository).toBe('');
    expect(settings.ai.enabled).toBe(true);
    expect(settings.ai.provider).toBe('gemini');
    expect(settings.notifications.onFailure).toBe(true);
  });

  it('should save updated settings to storage adapter', async () => {
    vi.mocked(StorageAdapter.get).mockResolvedValue(null);
    
    await SettingsService.updateSettings({
      ai: { enabled: false, provider: 'openai', token: 'sk-123' }
    });

    expect(StorageAdapter.set).toHaveBeenCalledWith(
      'codesync_user_settings',
      expect.objectContaining({
        ai: { enabled: false, provider: 'openai', token: 'sk-123' },
        github: expect.any(Object),
        notifications: expect.any(Object)
      })
    );
  });
});
