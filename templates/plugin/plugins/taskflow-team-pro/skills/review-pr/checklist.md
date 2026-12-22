# Review checklist

Load this when reviewing. Not every item applies to every change.

## Correctness
- [ ] Handles empty input, missing fields, null/undefined, zero, very large values
- [ ] Error paths return the right status code and do not leak internals
- [ ] Async code awaits what it starts; no unhandled promise rejections
- [ ] No off-by-one in pagination, ranges, dates and time zones
- [ ] Concurrent requests cannot corrupt state (unique constraints, transactions)

## Security
- [ ] Every new or changed route checks authentication and authorization
- [ ] Request body, params and query are validated (schema on the route)
- [ ] SQL is parameterized; no string-built queries
- [ ] No secrets, tokens or personal data in code, logs, error messages or tests
- [ ] New dependencies are maintained and needed

## Data and migrations
- [ ] Applied migrations are untouched; changes come as a new numbered migration
- [ ] New NOT NULL columns have a default or a backfill
- [ ] Indexes exist for new query patterns; no full-table scans on hot paths
- [ ] Multi-step writes are in one transaction

## Tests
- [ ] New behaviour has a test; bug fixes have a regression test
- [ ] Tests assert outcomes, not implementation details
- [ ] No skipped (`.skip`, `.only`) or flaky timing-based tests added

## API and compatibility
- [ ] Response shape and status codes unchanged for existing clients (or versioned)
- [ ] Docs / OpenAPI updated for new or changed endpoints
- [ ] Config and env vars documented in `.env.example`

## Maintainability
- [ ] Logic lives in the layer the project uses (route -> service -> db)
- [ ] Names say what things are; no dead code or commented-out blocks
