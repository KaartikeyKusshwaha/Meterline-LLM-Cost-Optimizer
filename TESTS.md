# Tests

Run `npm test` with Node 22. 35 tests in three files; none calls an external API.

## tests/engine.test.ts (21)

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
| routing keeps 80 percent on an eligible balanced model | Routing split reconciles |
| frontier workloads never route to lower tiers | Routing exclusion |
| intake calls only fixed free-tier model and validates structured response | LLM output validation |
| intake rejects invalid provider JSON and upstream failure | LLM output validation and failure |
| a $0 caching line explains itself | Reason shown when a repeated prefix saves nothing |
| routing never suggests the model already recommended | No duplicate suggestion |
| same-model savings exclude any model change | Caching and batch savings without a switch |

## tests/store.test.ts (1)

Runs the Postgres queries against an in-memory Postgres (PGlite): reports, leads and atomic caps.

## tests/server.test.ts (13)

| Test | Coverage |
| --- | --- |
| public report never contains lead email or company | Email and company stay out of public data |
| shared report has social tags and a PNG preview | Open Graph tags and PNG |
| intake without a key falls back to the manual form | Manual fallback without a key |
| over-long descriptions are rejected | Input length limit |
| invalid workloads and emails are rejected | Input validation |
| lead form is rate limited per IP | Per-IP rate limit |
| cross-origin posts are refused | Origin check |
| reservation covers the worst-case intake price and keeps the daily cap at $5 | Spend cap holds in the worst case |
| catalog covers six providers with at least three models each except DeepSeek | Provider coverage |
| a switch never raises the list price | Switches never raise list price |

## Browser and Lighthouse checks (2026-12-25, localhost)

Example workloads, draft restored after reload, already-efficient result, email save with delivery disabled, desktop and 375px widths, no console errors. Lighthouse 13.5.0 mobile scored 100 for performance, accessibility and best practices on the landing page and a report page. On the live Render site, report creation, reload, share page, preview image, lead capture, live Gemini intake and its fallback were checked, and the landing page scored 100 in the same Lighthouse categories. Supabase is not yet tested. The report email was delivered through Resend; without a verified domain, Resend delivers only to the account owner, so other visitors' leads are saved but not emailed.
