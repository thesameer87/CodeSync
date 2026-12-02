import type { PipelineStep } from '../PipelineStep';
import type { SyncContext } from '../SyncContext';
import { Logger } from '../../utils/Logger';
import { ReadmeBuilder } from '../../domain/ReadmeBuilder';

const CONTEXT = 'ReadmeStep';

export class ReadmeStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing ReadmeStep for ${context.id}`);
    Logger.info(CONTEXT, `[sync:${context.id}] README_STARTED`);
    const startTime = Date.now();
    
    try {
      const readmeContent = ReadmeBuilder.build(context.submission);
      
      Logger.info(CONTEXT, `[sync:${context.id}] README_COMPLETED elapsed=${Date.now() - startTime}ms`);
      
      return {
        ...context,
        status: 'GENERATING_README',
        artifacts: {
          ...context.artifacts,
          readmeContent
        }
      };
    } catch (error) {
      Logger.error(CONTEXT, `Failed to generate README`, error as Error);
      throw error;
    }
  }
}
