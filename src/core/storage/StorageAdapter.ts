import { Logger } from '../utils/Logger';

const CONTEXT = 'StorageAdapter';

export const StorageAdapter = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const result = await chrome.storage.local.get(key);
      return (result[key] as T) || null;
    } catch (error) {
      Logger.error(CONTEXT, `Failed to get key: ${key}`, error);
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<boolean> {
    try {
      await chrome.storage.local.set({ [key]: value });
      return true;
    } catch (error) {
      Logger.error(CONTEXT, `Failed to set key: ${key}`, error);
      return false;
    }
  },

  async remove(key: string): Promise<boolean> {
    try {
      await chrome.storage.local.remove(key);
      return true;
    } catch (error) {
      Logger.error(CONTEXT, `Failed to remove key: ${key}`, error);
      return false;
    }
  },

  async clear(): Promise<boolean> {
    try {
      await chrome.storage.local.clear();
      return true;
    } catch (error) {
      Logger.error(CONTEXT, 'Failed to clear storage', error);
      return false;
    }
  }
};
