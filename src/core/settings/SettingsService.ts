import { StorageAdapter } from '../storage/StorageAdapter';
import type { UserSettings } from '../domain/UserSettings';
import { Logger } from '../utils/Logger';

const CONTEXT = 'SettingsService';
const SETTINGS_KEY = 'codesync_user_settings';

const DEFAULT_SETTINGS: UserSettings = {
  github: {
    token: '',
    repository: ''
  },
  ai: {
    enabled: true,
    provider: 'gemini',
    token: ''
  },
  notifications: {
    onSuccess: true,
    onFailure: true
  }
};

export class SettingsService {
  static async getSettings(): Promise<UserSettings> {
    try {
      const storedSettings = await StorageAdapter.get<Partial<UserSettings>>(SETTINGS_KEY);
      if (!storedSettings) {
        return { ...DEFAULT_SETTINGS };
      }
      // Deep merge to ensure nested objects have defaults if missing
      return {
        github: { ...DEFAULT_SETTINGS.github, ...storedSettings.github },
        ai: { ...DEFAULT_SETTINGS.ai, ...storedSettings.ai },
        notifications: { ...DEFAULT_SETTINGS.notifications, ...storedSettings.notifications }
      };
    } catch (e) {
      Logger.error(CONTEXT, 'Failed to fetch settings, returning defaults', e);
      return { ...DEFAULT_SETTINGS };
    }
  }

  static async updateSettings(updates: Partial<UserSettings>): Promise<void> {
    const current = await this.getSettings();
    const newSettings: UserSettings = {
      github: { ...current.github, ...updates.github },
      ai: { ...current.ai, ...updates.ai },
      notifications: { ...current.notifications, ...updates.notifications }
    };
    
    await StorageAdapter.set(SETTINGS_KEY, newSettings);
    Logger.info(CONTEXT, 'Settings successfully updated in storage.');
  }
}
