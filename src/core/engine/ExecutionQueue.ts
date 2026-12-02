import type { SyncContext } from './SyncContext';
import { SyncEngine } from './SyncEngine';
import { StorageAdapter } from '../storage/StorageAdapter';
import { SyncHistoryService } from '../history/SyncHistoryService';
import { Logger } from '../utils/Logger';

const CONTEXT = 'ExecutionQueue';
const QUEUE_STORAGE_KEY = 'codesync_execution_queue';

export class ExecutionQueue {
  private queue: SyncContext[] = [];
  private isProcessing = false;
  private engine: SyncEngine;

  constructor(engine: SyncEngine) {
    this.engine = engine;
  }

  getQueue(): SyncContext[] {
    return this.queue;
  }

  async initialize(): Promise<void> {
    const savedQueue = await StorageAdapter.get<SyncContext[]>(QUEUE_STORAGE_KEY);
    if (savedQueue && savedQueue.length > 0) {
      this.queue = savedQueue;
      Logger.info(CONTEXT, `Restored ${this.queue.length} items from storage.`);
      this.processNext();
    }
  }

  async enqueue(context: SyncContext): Promise<void> {
    this.queue.push(context);
    await this.persist();
    Logger.debug(CONTEXT, `Enqueued Sync ID: ${context.id}. Queue length: ${this.queue.length}`);
    this.processNext();
  }

  private async persist(): Promise<void> {
    await StorageAdapter.set(QUEUE_STORAGE_KEY, this.queue);
  }

  private async processNext(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) {
      return;
    }

    this.isProcessing = true;
    const currentContext = this.queue[0];

    Logger.info(CONTEXT, `Processing Sync ID: ${currentContext.id}`);

    try {
      const finalContext = await this.engine.run(currentContext, async (updatedContext) => {
        this.queue[0] = updatedContext;
        await this.persist();
      });
      Logger.info(CONTEXT, `Final Status for ${finalContext.id}: ${finalContext.status}`);
      await SyncHistoryService.addSync(finalContext);
    } finally {
      this.queue.shift();
      await this.persist();
      this.isProcessing = false;
      this.processNext(); // Loop
    }
  }
}
