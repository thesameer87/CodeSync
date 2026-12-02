# ADR-0004: Manual Sync Only Approach

## Context
Our initial implementation automatically triggered GitHub synchronization as soon as a successful ("Accepted") LeetCode submission was detected. While seamless, this gave the user insufficient control over what gets uploaded to their repository, leading to accidental repository pollution (e.g., syncing messy trial runs). Furthermore, our initial DOM-based scraping mechanism proved brittle against LeetCode's dynamic SPA layout.

## Decision
CodeSync will abandon automatic uploading. Instead:
1. **Accepted submissions are detected but never uploaded automatically.**
2. CodeSync will inject a manual **"Sync with CodeSync"** button into the LeetCode UI when a valid submission context is detected.
3. GitHub synchronization begins **only** after explicit user action (clicking the button).
4. Synchronization data will be retrieved via the LeetCode GraphQL API using the `submissionId`, replacing fragile DOM scraping.

## Consequences

### Benefits:
- **Full Control:** User explicitly controls what reaches GitHub.
- **Cleaner Repository:** No accidental repository pollution with incomplete or unoptimized solutions.
- **Robust Extraction:** Using the LeetCode API guarantees 100% accurate code, runtime, and memory extraction, regardless of how LeetCode changes its DOM structure.
- **Better UX:** Explicit feedback states ("Syncing...", "Already synced", "Sync Failed") attached directly to the user's action.

### Trade-offs:
- **Extra Step:** The user must explicitly click "Sync" for every solution they wish to save, adding a small friction point compared to fully automatic background syncing.
- **Complex UI Lifecycle:** We must carefully manage the injection, state, and cleanup of our custom UI button within LeetCode's dynamic React application to avoid visual bugs or memory leaks.
