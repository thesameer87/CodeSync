import { Logger } from '../../core/utils/Logger';
import { fetchWithTimeout } from '../../core/utils/fetchWithTimeout';
import type { AIAdapter } from './AIAdapter';

const CONTEXT = 'OpenAIAdapter';

export class OpenAIAdapter implements AIAdapter {
  private readonly token: string;

  constructor(token: string) {
    this.token = token;
  }

  async generateExplanation(prompt: string): Promise<string> {
    Logger.debug(CONTEXT, `Sending prompt to OpenAI API...`);

    const url = 'https://api.openai.com/v1/chat/completions';
    
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'user', content: prompt }
        ]
      }),
      timeout: 15000
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json() as {
      choices?: Array<{
        message?: { content?: string };
      }>;
    };

    const text = data.choices?.[0]?.message?.content;
    if (!text) {
      throw new Error('OpenAI API returned an empty response.');
    }

    return text;
  }
}
