# Sprint 7 Report: AI Enhancer

## Decisions
- Created a pure `PromptService` separating the exact text and language mapping of prompts from the LLM Adapter entirely.
- Engineered the `AiStep` to swallow API errors, output timeouts, and completely empty/invalid responses by utilizing an `AIValidator`. This ensures non-fatal fallback (AI is optional, GitHub upload is primary).
- Implemented Vitest snapshot tests for the `ReadmeBuilder`. This catches strict Markdown deviations automatically in CI.

## Problems Encountered
- Validating the AI output requires trimming conversational text (e.g., "Here is your explanation..."). An array of common hallucinated string prefixes is stripped proactively inside `AIValidator`.

## Lessons Learned
- Creating the `OpenAIAdapter` with a manual timeout natively guarantees that users are not left hanging if the provider experiences downtime. Because the core pipeline persists state mid-step, failures simply proceed to the commit phase cleanly.

## Future Considerations
- The AI timeout duration and specific Model/Provider selections (e.g., Gemini vs OpenAI) will be wired up during Sprint 8 (Options Page) where `Settings` are formally retrieved from `chrome.storage.local`.
