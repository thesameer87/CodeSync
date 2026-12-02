import type { PipelineStep } from '../PipelineStep';
import type { SyncContext } from '../SyncContext';
import { Logger } from '../../utils/Logger';

const CONTEXT = 'MockSteps';

export class MockReadmeStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing MockReadmeStep for ${context.id}`);
    return {
      ...context,
      status: 'GENERATING_README',
      artifacts: { ...context.artifacts, readmeContent: '# Mock Readme' }
    };
  }
}

export class MockAiStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing MockAiStep for ${context.id}`);
    return {
      ...context,
      status: 'GENERATING_AI',
      artifacts: { ...context.artifacts, aiExplanation: 'Mock AI Output' }
    };
  }
}

export class MockGithubPrepareStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing MockGithubPrepareStep for ${context.id}`);
    return {
      ...context,
      status: 'PREPARING_COMMIT',
      artifacts: { 
        ...context.artifacts, 
        commitPayload: { files: [], message: 'mock', branch: 'main' } 
      }
    };
  }
}

export class MockGithubUploadStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    Logger.debug(CONTEXT, `Executing MockGithubUploadStep for ${context.id}`);
    return {
      ...context,
      status: 'UPLOADING'
    };
  }
}
