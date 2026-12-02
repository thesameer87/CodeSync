import { Logger } from '../../core/utils/Logger';
import { fetchWithTimeout } from '../../core/utils/fetchWithTimeout';
import type { AIAdapter } from './AIAdapter';

const CONTEXT = 'GeminiAdapter';

export class GeminiAdapter implements AIAdapter {
  private readonly apiKey: string;
  private requestCount = 0;
  private readonly MAX_GLOBAL_CALLS = 3;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async generateExplanation(prompt: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${this.apiKey}`;
    
    let attempt = 1;

    while (attempt <= 2) {
      if (this.requestCount >= this.MAX_GLOBAL_CALLS) {
        Logger.error(CONTEXT, `Global Gemini request limit reached (${this.MAX_GLOBAL_CALLS} calls).`);
        throw new Error('Gemini API request failed: Maximum request budget exceeded');
      }

      this.requestCount++;
      Logger.debug(CONTEXT, `GEMINI_REQUEST_STARTED attempt=${attempt} total_calls=${this.requestCount}`);
      const startTime = Date.now();

      try {
        const response = await fetchWithTimeout(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: prompt }]
            }]
          }),
          timeout: 45000
        });

        if (!response.ok) {
          const status = response.status;
          
          if ([429, 500, 502, 503, 504].includes(status) && attempt === 1) {
            Logger.warn(CONTEXT, `GEMINI_RETRY reason=${status} attempt=${attempt}`);
            attempt++;
            const retryAfter = response.headers.get('Retry-After');
            const delay = retryAfter ? parseInt(retryAfter) * 1000 : 2000;
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }

          let statusText = response.statusText || 'Unknown Error';
          if (status === 404) statusText = 'model not found';
          
          Logger.error(CONTEXT, `GEMINI_REQUEST_FAILED status=${status}`);
          throw new Error(`Gemini API request failed: HTTP ${status} — ${statusText}`);
        }

        const data = await response.json() as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          Logger.info(CONTEXT, `GEMINI_REQUEST_COMPLETED elapsed=${Date.now() - startTime}ms total_calls=${this.requestCount}`);
          return text;
        }

        throw new Error('Gemini API request failed: Malformed response format');
      } catch (e) {
        if (attempt === 1 && (!(e instanceof Error) || !e.message.startsWith('Gemini API request failed'))) {
           Logger.warn(CONTEXT, `GEMINI_RETRY reason=network_error attempt=${attempt}`);
           attempt++;
           await new Promise(resolve => setTimeout(resolve, 2000));
           continue;
        }

        if (e instanceof Error && e.message.startsWith('Gemini API request failed')) {
           throw e;
        }

        const msg = (e as Error).message;
        Logger.error(CONTEXT, `GEMINI_REQUEST_FAILED error=${msg}`);
        throw new Error(`Gemini API request failed: ${msg}`);
      }
    }

    throw new Error('Gemini API request failed: Unknown execution path');
  }
}
