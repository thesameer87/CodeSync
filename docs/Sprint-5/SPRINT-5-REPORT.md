# Sprint 5 Report: GitHub Integration

## Decisions
- The `GitHubAdapter` is fully decoupled from the engine and `Submission` object. It strictly takes a `CommitPayload` and returns a `GitHubResult` without any reference to UI or Chrome APIs.
- The `CommitBuilder` acts as a pure domain factory that merges the Code, README, and AI explanation into a standard `CommitPayload` file tree. 
- The `SyncEngine` was modified to accept an `onStepComplete` callback. This guarantees that `StorageAdapter.set()` executes immediately after a state transition, permanently persisting the state to the local disk in case the browser closes mid-upload.

## Problems Encountered
- Mocking the GitHub API fetch loop with exponential backoff required simulating `await new Promise` timers. When real REST APIs are used in future QA, the error handling logic is perfectly in place to catch `429` Rate Limits and backoff exponentially.

## Lessons Learned
- Creating the `CommitBuilder` completely independently of the `GitHubAdapter` proves the value of the port-and-adapter architecture. Later, if we introduce a GitLab integration, the `CommitBuilder` logic remains 100% untouched.

## Future Considerations
- Refactoring the `PipelineStep` interfaces to return a central `PipelineResult` object (as proposed in the pre-sprint notes) is an excellent architectural evolution that will likely be proposed via ADR in Sprint 8.
