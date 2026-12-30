# Optional pure reference decision checks

The reference modules evaluate already-assessed synthetic or private facts in memory. They do not authenticate facts, send messages, acquire leads, access accounts, manage a database, spend, change stage or grant permission. This reference selection covers qualification, priority/intake, replenishment, commercial readiness, portfolio use, accepted engagement, payment evidence/production preflight and settlement. It does not include operational migration, real lead-stage/ledger CLI or a scheduler. The sample-specific five-image manifest and campaign resource limits model particular profiles; do not treat them as universal rules; adapt only through explicit profile adoption and tests.

Node.js 20+ (built-in test runner); no dependencies or provider calls:

```sh
node --test reference/*.test.mjs
```

All fixture examples are synthetic. A green check does not establish that real facts are verified or an external action is authorized.

## Campaign projection (optional)
`projectCampaigns(input)` in `campaign-learning.mjs` evaluates a schema 1 single-brand projection of strategies, campaigns, placements, observations, resources and reviews; the complete fictional fixture is in `campaign-learning.test.mjs`. This is a typed evidence projection, not an executor, approval store, transactional budget system, authenticating service or required campaign database. Actual filled records and sources remain private.
- Strategy/wave optional for routine/ad hoc, nested timestamp windows when linked; canonical UTC ISO milliseconds plus timezone, end-exclusive placement/effect, inclusive observation cutoff. Intended destinations are declared but not verified permissions.
- One outcome-linked primary, optional diagnostics/guardrails; explicit baseline, account aggregate vs exact verified placement or distinct non-placement execution evidence. Canonical measurement IDs prevent replay. Disjoint compatible cohorts only, rate sample is denominator; unknown, late, partial, zero and undefined distinct. Arm-only A/B observations and per-arm guardrails supported; comparison descriptive, not causal.
- Exact placement version and manifest, independent verified state distinct from owner confirmation. Economic IDs independent of receipt-line, positive allocation parts-per-million, resource quantities nonnegative safe integer declared units, cash minor units, credit provider unit. Subtotals serialize exact BigInt quantity-millionths (divide by 1,000,000 in declared unit); cost ratio is exact rational and only with complete actual attributable cash coverage.
- Returns status, metric summaries, resource subtotals and KEEP/CHANGE/TEST/STOP recommendation; no external effect authority. Review refs are assertions only. `validateReleaseEvidence` checks exact-version assertions for public package reference tests, checksums, independent review, privacy and owner authorization; never authenticates them. The reference module and tests make no provider calls.
