# Review rules

- Important: SQL built from user input, a missing `await`, or an API change that breaks existing clients.
- Every new query parameter needs a test with an invalid value. A missing one is Important.
- Report at most three nits.
- Skip formatting: Prettier and ESLint check it.
