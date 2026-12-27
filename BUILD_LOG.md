# Build log

This retrospective follows the reorganized commit history. Dates group related changes. Hours are estimates based on the scope of each group, not tracked time.

## Day 1 — 2026-12-22

**Estimated hours:** 4

**Shipped today:** Built the pricing catalog, workload validation and monthly cost calculator. Connected the intake and report APIs to a responsive editor so visitors can enter workloads and share a savings report.

**Learned:** Routing and model changes can target the same requests. Counting both savings independently inflates the total.

**Stuck on:** Validating the intake flow when a provider returns incomplete data.

**Tomorrow:** Document the calculation assumptions and test failure cases.

## Day 2 — 2026-12-23

**Estimated hours:** 2

**Shipped today:** Documented pricing sources, model tiers and the calculation rules. Added tests for intake response failures and extended linting to the browser code.

**Learned:** A successful provider request can still return data the calculator cannot use. The response needs validation before it reaches the editor.

**Stuck on:** Checking how much of the daily budget each intake should reserve.

**Tomorrow:** Compare the reservation with actual call costs and simplify the report layout.

## Day 3 — 2026-12-24

**Estimated hours:** 3.5

**Shipped today:** Updated model prices and context windows, revised the intake allowance from 5 to 500 calls per day within the $5 budget, and added API tests. Redesigned the results as an itemized cost statement.

**Learned:** The old reservation was roughly 200 times the cost of a call. It exhausted the allowance long before the budget ran out.

**Stuck on:** Verifying storage and report rendering on a deployed instance.

**Tomorrow:** Configure hosting and connect a hosted database.

## Day 4 — 2026-12-25

**Estimated hours:** 3

**Shipped today:** Added Render configuration, a Vercel API entry point and Neon storage. Documented the Vercel setup and linked the development log from the submission files.

**Learned:** A shared report needs to survive a new server instance. Moving report storage to Postgres made that possible across requests.

**Stuck on:** Share images lost their text in the deployed environment.

**Tomorrow:** Bundle a font and check the full report flow on Render.

## Day 5 — 2026-12-26

**Estimated hours:** 3

**Shipped today:** Bundled a font for share images, connected Render to managed Postgres and added storage tests. Recorded the live test results and Lighthouse report.

**Learned:** Local fonts hid a deployment dependency. Packaging the font with the renderer made the text available on the server.

**Stuck on:** Live requests exposed a problem with how the visitor limit identified clients behind Render's proxies.

**Tomorrow:** Check visitor limits, intake access and email delivery on the live site.

## Day 6 — 2026-12-27

**Estimated hours:** 2.5

**Shipped today:** Fixed visitor limits behind Render's proxies and rejected requests with guessed intake IDs. Recorded the live email test, documented the recipient restriction and completed the retrospective. Talked to three people who tried the tool, collected their written answers and fixed what they found: same-model savings shown separately, reasons for $0 caching, a public-link notice and a later sales offer.

**Learned:** Testing through the public URL exposed proxy behavior that local API tests missed. The email test also showed how domain verification affects who can receive reports.

**Stuck on:** Sending reports to arbitrary recipients requires a verified domain. A refreshed demo is still pending.

**Next:** Verify the sending domain, record the redesigned report flow and observe a user entering a real workload.
