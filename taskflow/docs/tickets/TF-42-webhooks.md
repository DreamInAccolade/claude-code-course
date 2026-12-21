# TF-42: Notify other tools when a task is done

**Requested by:** the support team
**Priority:** high

## Why

Our support tool and our team chat need to know when a task is finished.
Today someone copies the news by hand, and it is often forgotten.

## What we want

- When a task's status changes to `done`, TaskFlow sends an HTTP `POST` to each URL in the
  `WEBHOOK_URLS` environment variable (comma-separated).
- The body is JSON: `{ "event": "task.completed", "task": { ...the task... }, "sentAt": "<ISO time>" }`.
- Each request has an `X-TaskFlow-Signature` header: the HMAC-SHA256 of the body, in hex,
  with the secret in `WEBHOOK_SECRET`, so receivers can check it came from us.
- A slow or broken receiver must never slow down or break the API: the PATCH answers at once,
  delivery happens in the background, with a 5 second timeout.
- No webhook when a task is created as `done`, or when a `done` task is saved again as `done`.

## Done when

- The behaviour above is covered by tests (no real network in the tests).
- The README explains `WEBHOOK_URLS` and `WEBHOOK_SECRET`.
- CI is green and the change is reviewed in a pull request.
