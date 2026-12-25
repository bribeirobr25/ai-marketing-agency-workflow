# Optional pure reference decision checks

The reference modules evaluate already-assessed synthetic or private facts in memory. They do not authenticate facts, send messages, acquire leads, access accounts, manage a database, spend, change stage or grant permission. This reference selection covers qualification, priority/intake, replenishment, commercial readiness, portfolio use, accepted engagement, payment evidence/production preflight and settlement. It does not include operational migration, real lead-stage/ledger CLI or a scheduler. The sample-specific five-image manifest and campaign resource limits model particular profiles; do not treat them as universal rules; adapt only through explicit profile adoption and tests.

Node.js 20+ (built-in test runner); no dependencies or provider calls:

```sh
node --test reference/*.test.mjs
```

All fixture examples are synthetic. A green check does not establish that real facts are verified or an external action is authorized.
