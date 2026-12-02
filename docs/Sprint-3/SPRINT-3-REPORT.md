# Sprint 3 Report: Core Domain & Platform Detection

## Decisions
- Used `Object.freeze()` to return a strictly immutable `Readonly<Submission>` from the provider, fulfilling architectural constraint #2.
- Isolated all pure business logic inside `src/core/domain/` which has no references to Chrome or DOM APIs, fulfilling architectural constraint #5.
- Created `PlatformProvider` interface and explicitly mapped `LeetCodeProvider` to it for future extensibility (Constraint #4).
- Formalized `SubmissionValidator` as an independent domain entity so background workers don't contain validation logic (Constraints #6 & #9).
- Introduced typed custom errors extending a base `CodeSyncError` (Constraint #7).

## Problems Encountered
- Emitting the `SUBMISSION_DETECTED` event strictly required updating `MessageBus` definitions to accept payload generics properly while ignoring internal fields like `requestId`. This was resolved in the pre-sprint infrastructure updates.

## Lessons Learned
- Creating a purely disconnected Domain Layer for a Chrome extension forces very clean boundaries, preventing DOM coupling in the background orchestrator.

## Future Considerations
- The DOM observer inside `LeetCodeProvider.detect()` is heavily mocked right now. The real implementation will need to intercept dynamic React DOM changes, which might require `XHR` interception if the DOM is too unreliable.
