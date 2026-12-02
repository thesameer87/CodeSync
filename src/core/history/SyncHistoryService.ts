import { StorageAdapter } from '../storage/StorageAdapter';
import type { SyncContext } from '../engine/SyncContext';

const HISTORY_KEY = 'codesync_history';

export class SyncHistoryService {
  static async getHistory(): Promise<SyncContext[]> {
    const history = await StorageAdapter.get<SyncContext[]>(HISTORY_KEY);
    return history || [];
  }

  static async addSync(context: SyncContext): Promise<void> {
    // Keep only the last 50 syncs to prevent unbound storage growth
    const history = await this.getHistory();
    const updatedHistory = [context, ...history].slice(0, 50);
    await StorageAdapter.set(HISTORY_KEY, updatedHistory);
  }
}
