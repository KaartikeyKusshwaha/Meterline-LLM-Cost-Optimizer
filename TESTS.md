# Tests

Run npm test with Node 22. All tests are in tests/engine.test.ts.

| Test | Coverage |
| --- | --- |
| list cost uses input and output per million | Correct token component prices |
| frontier requirement excludes lower task tiers | Task quality constraint |
| cheapest option respects context and task tiers | Candidate filtering and savings |
| cache includes 20% writes and 80% reads | Write and hit prices |
| short repeated prefix cannot claim savings | Minimum cacheable length |
| batch only applies to eligible traffic | Partial batch share |
| lever reconciliation proves no double counting | Savings reconcile with baseline, annual and committed figures |
| cache and batch discounts are applied to remaining cost | Stacked savings |
| long context rates are calculated at applicable band | OpenAI threshold |
| multiple lines sum exactly | Aggregation |
| invalid LLM model and range rejected | Validation failures |
| valid structured intake preserves inferred fields | Valid extraction schema |
| unknown fields cannot leak to public report | Strict allowlist |
| storage atomic budget reservation and lead isolation | SQLite cap and PII separation |

Local browser flow additionally verified using an existing Playwright installation: landing, example workloads, draft restored after reload, AI unavailable message, report generation, PNG signature, public metadata, synthetic email save with external email disabled, public report reload, and a 390px viewport. The tests did not call external APIs. Live credentials and deployed Lighthouse checks remain required.


Additional tests: routing retains 80% current traffic and reconciles savings; frontier workloads exclude routing. 18 total tests.
Local mobile Lighthouse (landing, localhost): Performance 99; Accessibility 100; Best Practices 100. The deployed URL must be checked separately.


Two mocked HTTP intake tests verify the fixed free-tier endpoint and structured response, and reject invalid JSON or upstream failure. No real external request is made.

