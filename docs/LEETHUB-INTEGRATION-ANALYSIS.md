# LeetHub Integration Analysis

## Overview
This document analyzes the reference implementation from `LeetHub-2.0` to identify patterns we can reuse and anti-patterns we must reject for CodeSync's new Manual Sync architecture.

## Feature Breakdown

| Feature | LeetHub Implementation | What We Reuse | What We Reject | CodeSync Implementation | Reason |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Manual Sync Button** | `MutationObserver` looking for `.flex.flex-none.gap-2...` to inject an orange "Sync w/ LeetHub" button. | The `MutationObserver` and injection point (near the Solution button). | Hardcoded inline styles. Overly complex multi-observer logic. | Inject a native-looking `[ CodeSync ]` button observing URL changes and the dynamic layout. | Ensures our button appears reliably without breaking LeetCode's SPA nature. |
| **Submission ID Extraction** | Uses regex on the URL: `window.location.href.match(/...submissions\/(\d+)/)[1]` | The concept of extracting the ID from the URL or GraphQL response. | Assuming the URL always has the ID immediately. | We will extract the `submissionId` from the URL. | The URL is the most reliable client-side indicator of the current submission context. |
| **API Request Mechanism** | `fetch` calls to `https://leetcode.com/graphql` with raw queries inside `loader()`. | Querying the internal GraphQL API directly instead of DOM scraping. | Mixing GraphQL queries directly with UI logic. | We will create an isolated `LeetCodeClient` that handles all GraphQL communication. | Separation of concerns; the UI shouldn't know about GraphQL schemas. |
| **Data Extraction** | Scrapes `Runtime`, `Memory`, `Language`, and `Code` from the GraphQL response `submissionDetails`. | Relying on the API response as the single source of truth for submission data. | Passing raw API objects around. | `LeetCodeClient` will map the GraphQL response into our immutable `Submission` domain model. | Prevents API schema changes from breaking the orchestration engine. |
| **Authentication** | Hardcoded client secrets in `oauth2.js`. | None. | Hardcoded secrets; exposing credentials in the client. | We retain our existing GitHub Device Flow OAuth implementation. | Security best practices. CodeSync is secure by design. |
| **GitHub Uploading** | Direct `PUT` requests in `leetcode.js` with manual `409` retry logic. | None. | Monolithic design where the content script handles git commits. | We retain our existing `SyncEngine`, `ExecutionQueue`, and `GitHubAdapter` running in the Background Worker. | Architecture must remain loosely coupled. UI triggers events; Background orchestrates. |

## Conclusion
LeetHub provides a great blueprint for **how to fetch reliable data** (Submission ID + GraphQL), but its architectural design (a massive monolithic content script that handles UI, API, and Git) is fundamentally incompatible with CodeSync's decoupled domain-driven design. We will adopt its API extraction strategy while routing the resulting data through our existing secure background pipeline.
