import type { PipelineStep } from '../PipelineStep';
import type { SyncContext } from '../SyncContext';
import { Logger } from '../../utils/Logger';
import { PromptService } from '../../ai/PromptService';
import { AIValidator } from '../../ai/AIValidator';
import { SettingsService } from '../../settings/SettingsService';
import { OpenAIAdapter } from '../../../adapters/ai/OpenAIAdapter';
import { GeminiAdapter } from '../../../adapters/ai/GeminiAdapter';
import type { AIAdapter } from '../../../adapters/ai/AIAdapter';
import { SmartAnalysisFallback } from '../../ai/SmartAnalysisFallback';

const CONTEXT = 'AiStep';

export class AiStep implements PipelineStep {
  async execute(context: SyncContext): Promise<SyncContext> {
    const settings = await SettingsService.getSettings();

    if (!settings.ai.enabled) {
      Logger.info(CONTEXT, 'AI is disabled in settings. Generating smart structural analysis.');
      const disabledOutput = `# 🤖 AI IS DISABLED 🤖\n\n**Note:** You are seeing the generic fallback template because AI is turned off in the CodeSync Extension Options.\n\n*Please open the extension, go to Options, toggle "Enable AI Features", and save!*`;
      return this.transitionToNext(context, disabledOutput);
    }

    if (!settings.ai.token || settings.ai.token.trim().length === 0) {
      Logger.info(CONTEXT, 'AI API key not configured in Options. Generating smart structural analysis.');
      const missingKeyOutput = `# 🔑 API KEY MISSING 🔑\n\n**Note:** You are seeing the generic fallback template because your API Key is missing or blank in the CodeSync Extension Options.\n\n*Please open the extension, select your provider, paste your API key, and click Save.*`;
      return this.transitionToNext(context, missingKeyOutput);
    }

    Logger.debug(CONTEXT, `Executing AiStep for ${context.id} (Provider: ${settings.ai.provider})`);
    Logger.info(CONTEXT, `[sync:${context.id}] AI_STARTED`);
    const startTime = Date.now();
    
    const prompt = PromptService.generateExplanationPrompt(context.submission);

    try {
      let adapter: AIAdapter;
      if (settings.ai.provider === 'gemini') {
        adapter = new GeminiAdapter(settings.ai.token.trim());
      } else {
        adapter = new OpenAIAdapter(settings.ai.token.trim());
      }

      let rawOutput = await adapter.generateExplanation(prompt);
      let sanitizedOutput: string;

      try {
        sanitizedOutput = AIValidator.sanitizeAndValidate(rawOutput);
      } catch (validationError) {
        Logger.warn(CONTEXT, `First AI attempt failed validation: ${(validationError as Error).message}. Retrying...`);
        const retryPrompt = PromptService.generateRetryPrompt(context.submission, (validationError as Error).message);
        rawOutput = await adapter.generateExplanation(retryPrompt);
        
        try {
          sanitizedOutput = AIValidator.sanitizeAndValidate(rawOutput);
        } catch (retryError) {
          Logger.error(CONTEXT, `AI Retry failed validation: ${(retryError as Error).message}`);
          // DEBUG MODE: Return the raw output and error so it renders in GitHub
          const debugOutput = `# 🚨 AI VALIDATION FAILED 🚨\n\n**Validation Error:** ${(retryError as Error).message}\n\n---\n\n## Raw Output from AI:\n\n\`\`\`markdown\n${rawOutput}\n\`\`\``;
          return this.transitionToNext(context, debugOutput);
        }
      }
      
      Logger.info(CONTEXT, `[sync:${context.id}] AI_COMPLETED elapsed=${Date.now() - startTime}ms`);
      
      return this.transitionToNext(context, sanitizedOutput);
    } catch (error) {
      const errorMsg = (error as Error).message;
      Logger.warn(CONTEXT, `AI API call failed entirely (${errorMsg}).`);
      Logger.info(CONTEXT, 'GEMINI_FALLBACK_USED');
      
      const fallbackText = SmartAnalysisFallback.generate(context.submission);
      
      // Filter out any accidental API keys from the error message
      const sanitizedErrorMsg = errorMsg.replace(/key=[^&\s]*/g, 'key=***');

      // DEBUG MODE: Surface the exact diagnostic and then render the fallback
      const combinedOutput = `> 🚨 **API CALL FAILED** 🚨\n> **Error:** ${sanitizedErrorMsg}\n>\n> *This means the AI provider rejected the request completely. Falling back to static structural analysis.*\n\n---\n\n${fallbackText}`;
      
      return this.transitionToNext(context, combinedOutput);
    }
  }

  private transitionToNext(context: SyncContext, explanation?: string): SyncContext {
    return {
      ...context,
      status: 'GENERATING_AI',
      artifacts: {
        ...context.artifacts,
        aiExplanation: explanation
      }
    };
  }
}
