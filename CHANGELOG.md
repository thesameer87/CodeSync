# Changelog

## [0.1.0] - 2026-08-08
### Added
- Initial project bootstrap using Vite, React, and TypeScript.
- Configured ESLint and Prettier for strict coding standards.
- Designed CSS root tokens per the PDS light-theme guidelines.
- Created base `manifest.json` for Manifest V3 extension loading.

## [0.2.0] - 2026-08-08
### Added
- Background Service Worker and LeetCode Content Script entry points.
- `MessageBus` for strictly typed communication between Chrome extension layers.
- `StorageAdapter` to abstract `chrome.storage.local`.
- `Logger` service for centralized and formatted console debugging.
- Vite Rollup configuration to support multiple independent script outputs.

## [0.3.0] - 2026-08-08
### Added
- `PlatformProvider` pure interface for decoupled platform extraction.
- `Submission` domain model enforcing immutability (`Readonly`).
- `SubmissionValidator` for centralized data validation outside of background workers.
- Typed Domain Errors (`SubmissionExtractionError`, `ProviderUnavailableError`, `ValidationError`).
- `LeetCodeProvider` encapsulating all DOM interaction logic.

## [0.4.0] - 2026-08-08
### Added
- `SyncContext` and `SyncStatus` models containing strict states (PENDING -> GENERATING_README -> GENERATING_AI -> PREPARING_COMMIT -> UPLOADING -> COMPLETED).
- `PipelineStep` interface for standardizing Sync Engine logic modules.
- `SyncEngine` orchestrator for strictly transitioning the SyncContext state machine.
- `ExecutionQueue` for strictly ordered (FIFO) background processing without race conditions or parallel overlaps.
- Integrated `ExecutionQueue` recovery via `StorageAdapter` on extension startup.

## [0.5.0] - 2026-08-08
### Added
- `GitHubAdapter` acting as the sole interface for all network calls to the GitHub API, completely decoupled from the Engine logic and with exponential backoff built-in.
- `CommitBuilder` domain factory isolated to format submissions into strict file trees.
- Mid-pipeline storage persistence: The `SyncEngine` now emits `onStepComplete` triggers so the `ExecutionQueue` can save exact pipeline states between stages (surviving browser closures).

## [0.6.0] - 2026-08-08
### Added
- `ReadmeBuilder` executing pure domain logic to format problem metadata into a deterministic Markdown template with corresponding visual emojis.
- `ReadmeStep` orchestrating the builder and merging the resulting Markdown into `SyncContext.artifacts.readmeContent`.

## [0.7.0] - 2026-08-08
### Added
- `OpenAIAdapter` and `AiStep` integrating Large Language Models into the SyncEngine pipeline.
- `PromptService` isolating strict LLM prompt generation from the background workers.
- `AIValidator` implementing a sanitization layer that strips conversational wrappers from untrusted AI output.
- Non-fatal AI execution: The pipeline now safely recovers from AI timeouts or quota limits and uploads the static README without crashing.
- Integrated `vitest` and automated snapshot testing to permanently enforce `ReadmeBuilder` template adherence.

## [0.8.0] - 2026-08-08
### Added
- `UserSettings` interface and `SettingsService` class to strictly manage configurations without exposing Chrome APIs to the UI.
- React-powered Options Page mapped as a dedicated entry point (`options.html`) in Vite.
- Options UI featuring tabs for GitHub config, AI parameters, and Notification preferences, strictly adhering to the Product Design Specification's CSS tokens.
- Deep-merging default settings mechanism to dynamically patch legacy or incomplete `chrome.storage` states upon retrieval.

## [0.9.0] - 2026-08-08
### Added
- `SyncHistoryService` to persist bounded historical lists of sync events once the `ExecutionQueue` finishes processing them.
- React-powered Popup UI displaying daily activity aggregations, real-time sync progress status, and system configuration readouts.
- Tight integration with `SettingsService` ensuring that the Popup functions exclusively as a read-only viewer, honoring the port-and-adapter architecture.

## [1.0.1] - 2026-08-08 (Hotfix)
### Fixed
- **LeetCode DOM Scraper:** Replaced the hardcoded Sprint 3 "Two Sum" mock data in `LeetCodeProvider.ts` with a real DOM extraction strategy. The content script now accurately parses the problem slug, title, code, runtime, memory, and difficulty dynamically from the LeetCode UI.

## [1.0.0] - 2026-08-08
### Added
- **Release Automation:** Integrated `scripts/package.js` and `npm run release` to automatically bundle clean `.zip` distributables for the Chrome Web Store.
- **Documentation:** Replaced the development README with a user-facing public README. Included the official MIT License.
- **QA Checklist:** Formalized the release procedure into `RELEASE_CHECKLIST.md` decoupling automated integration testing from manual smoke testing.

### Changed
- **Version:** Bumped `manifest.json` and `package.json` to 1.0.0 to reflect production readiness.
