# Sprint 4 Report: Sync Engine

## Decisions
- The `SyncEngine` was designed to accept an array of `PipelineStep` instances. This drastically improves extensibility and testing, as steps can be mocked (as done in this sprint) or easily swapped (e.g., `PipelineMiddleware`).
- The `ExecutionQueue` strictly isolates execution. It pops the first item, runs the pipeline, persists state, and awaits its entire completion before advancing the loop. This guarantees exact FIFO and 0 parallelism.
- UUID `crypto.randomUUID()` is used for `SyncContext.id` generation when a context is spawned in the background, which is natively supported in MV3 Service Workers.

## Problems Encountered
- Ensuring that errors during `executionQueue.enqueue()` are caught gracefully was necessary because the message handler must return a synchronous `false` response while the enqueue persistence happens asynchronously.

## Lessons Learned
- Implementing the engine loop sequentially with `await step.execute(context)` provides an exceptionally clean mechanism to abort execution immediately if a step transitions the status to `FAILED` or `CANCELLED`.

## Future Considerations
- Broadcasting events back to the UI popup hasn't been implemented yet because the Popup UI sprint is later. Currently, the orchestrator just logs state transitions. We will use `MessageBus` to push UI updates when the popup is built.
