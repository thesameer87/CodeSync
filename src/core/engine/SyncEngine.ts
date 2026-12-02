import type { SyncContext } from './SyncContext';
import type { PipelineStep } from './PipelineStep';
import { Logger } from '../utils/Logger';

const CONTEXT = 'SyncEngine';

export class SyncEngine {
  private steps: PipelineStep[];

  constructor(steps: PipelineStep[]) {
    this.steps = steps;
  }

  async run(initialContext: SyncContext, onStepComplete?: (ctx: SyncContext) => Promise<void>): Promise<SyncContext> {
    let currentContext = { ...initialContext };
    
    Logger.info(CONTEXT, `Starting pipeline for Sync ID: ${currentContext.id}`);

    try {
      for (const step of this.steps) {
        if (currentContext.status === 'FAILED' || currentContext.status === 'CANCELLED') {
          Logger.warn(CONTEXT, `Pipeline aborted at state: ${currentContext.status}`);
          break;
        }

        currentContext = await step.execute(currentContext);

        if (onStepComplete) {
          await onStepComplete(currentContext);
        }
      }

      if (currentContext.status !== 'FAILED' && currentContext.status !== 'CANCELLED') {
        currentContext.status = 'COMPLETED';
        currentContext.timestamps.completedAt = Date.now();
        Logger.info(CONTEXT, `Pipeline completed successfully for Sync ID: ${currentContext.id}`);
        Logger.info(CONTEXT, `[sync:${currentContext.id}] SYNC_COMPLETED elapsed=${Date.now() - (currentContext.timestamps.startedAt || Date.now())}ms`);
        if (onStepComplete) {
          await onStepComplete(currentContext);
        }
      }

    } catch (error) {
      Logger.error(CONTEXT, `Fatal error in pipeline for Sync ID: ${currentContext.id}`, error);
      currentContext.status = 'FAILED';
      Logger.info(CONTEXT, `[sync:${currentContext.id}] SYNC_FAILED`);
    }

    return currentContext;
  }
}
