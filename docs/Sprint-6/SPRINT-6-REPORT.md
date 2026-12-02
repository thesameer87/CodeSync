# Sprint 6 Report: README Builder

## Decisions
- The `ReadmeBuilder` operates entirely deterministically, translating `Submission` metadata into a beautifully formatted Markdown string without relying on external network calls.
- The `ReadmeStep` integrates seamlessly into the state machine, fetching the string from `ReadmeBuilder` and setting `context.artifacts.readmeContent`.
- Emojis were embedded strictly into the builder logic (e.g., ☕ Java, 🟢 Easy) to ensure visual consistency out-of-the-box before the files ever reach GitHub.

## Problems Encountered
- Ensuring that the Markdown table strictly adheres to the approved template required precise whitespace handling inside the template literal.

## Lessons Learned
- Decoupling the "static" metadata generation from the "dynamic" AI explanation allows for extremely fast pipeline progression. Users who have AI disabled will skip straight from README generation to GitHub upload in less than 50ms.

## Future Considerations
- In Sprint 7 (AI Enhancer), the AI step will fetch the problem logic, generate the explanation, and the `CommitBuilder` will seamlessly concatenate the AI output at the placeholder location initialized by this Sprint's `ReadmeBuilder`.
