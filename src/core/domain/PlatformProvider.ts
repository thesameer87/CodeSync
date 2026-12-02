import type { Submission } from './Submission';

export interface PlatformProvider {
  /**
   * Initializes the provider's DOM observers to detect submission context
   * and inject manual sync UI.
   */
  detect(onManualSyncRequested: (submission: Submission, isForce: boolean, updateUI: (status: 'SYNCING' | 'SYNCED' | 'ALREADY_SYNCED' | 'FAILED') => void) => void): void;
}
