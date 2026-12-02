# Sprint 2 Report: Infrastructure

## Decisions
- Used Vanilla `chrome.storage.local` API wrapped in a strongly-typed `StorageAdapter` to abstract away Chrome specifics.
- Implemented a unified `MessageBus` to strongly type the communication between the Content Script and Service Worker, mitigating string-based event bugs.
- Configured Vite with multiple Rollup input entry points to generate independent JS files for `background`, `content`, and `popup` without relying on beta Vite plugins.

## Problems Encountered
- Vite defaults to a single HTML entry point, requiring custom `rollupOptions` in `vite.config.ts` to output `src/background/index.js` and `src/content/index.js`.
- Ensuring TypeScript types for Chrome APIs required installing `@types/chrome`.

## Lessons Learned
- Creating a centralized `Logger` early on significantly improves debugging capabilities across different extension contexts (Popup, Content, Background) which traditionally have isolated console outputs.

## Future Considerations
- The `StorageAdapter` may need an in-memory caching layer if rapid sequential reads occur in the Sync Engine, though `chrome.storage.local` is sufficient for current requirements.
