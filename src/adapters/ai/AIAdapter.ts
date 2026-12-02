export interface AIAdapter {
  generateExplanation(prompt: string): Promise<string>;
}
