import type { SyncContext } from './SyncContext';

export interface PipelineStep {
  execute(context: SyncContext): Promise<SyncContext>;
}
