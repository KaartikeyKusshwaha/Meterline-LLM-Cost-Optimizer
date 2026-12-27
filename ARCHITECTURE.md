# Architecture

```mermaid
flowchart LR
    U[Browser / local draft] -->|Optional description| A[Express intake endpoint]
    A --> V[IP limit and atomic daily reserve]
    V --> G[Gemini free tier]
    G --> Z[Strict Zod validation]
    Z --> U
    U -->|Reviewed workloads| E[Deterministic TypeScript engine]
    E --> R[(Report snapshots)]
    R --> P[Public URL and PNG preview]
    U -->|Post-result email| L[Lead endpoint]
    L --> D[(Private leads)]
    L --> M[Resend transactional email]
    V --> S[(Rate and spend counters)]
```

The client persists form state in localStorage and sends only an explicit description to intake. The API validates length, rate and budget before issuing one structured-output request. Zod verifies known model IDs, allowed task/quality values, bounded numbers, supported token lengths and inferred field names. A valid response populates the review form. A non-successful response preserves manual entry.

Submitting reviewed lines validates the same schema again. For each model price, cost = requests × (input tokens × input price + output tokens × output price) / 1,000,000. Context and task quality determine eligibility. Evaluate list model cost and optimised outcomes. Compare the original model, a full replacement and a route with 20% easy traffic where the task is suitable. Cache and batch then operate on the allocated model traffic only. Cache hits are estimated at 80% for sufficiently long prefixes; write prices are included when published. The result excludes provider contracts, taxes, tool calls and unknown token expansion. The 20% Meterline discount on optimised spend is separate and illustrative.

The server stores immutable report snapshots using UUIDs. The public endpoint returns only the validated numeric workload and calculation. Lead records are in their own table and the endpoint checks report existence; email processing uses Resend. HTML includes dynamic social metadata and Sharp renders a 1200 × 630 PNG. SQLite supports local development; Supabase Postgres with RLS is the production backend.

## Stack choices

Express simplifies routing, JSON and static files; `src/app.ts` builds the app and `src/server.ts` only listens, so endpoints can be tested in process. Native browser interfaces keep the bundle small while the backend benefits from strict TypeScript. Zod is shared between input and response validation. Supabase provides Postgres and transactional atomic counters through RPC; a local SQLite database allows testing with no credentials. Sharp generates social images on demand.

## Bounded intake and abuse controls

Use a dedicated unbilled Gemini project, Gemini 3.1 Flash-Lite, maximum 1,800 description characters, one retry after a failure, 2,048 generated tokens and 12-second timeout. Free-tier quotas are a second protection. Reserve 2 cents for each attempted inference (including failures) against a global UTC-day cap of $5 before dispatch, which allows 250 intakes a day. At $0.25 input and $1.50 output per million, a call with 8,000 input tokens and 2,048 output tokens costs about $0.0051, and a test checks that the reservation stays above the worst case. No tools, paid services, retries, multiple candidates, or dynamic model selection. The database atomically reserves across instances. When cap or rate is reached the endpoint returns a clear message and manual flow remains available. Production must use a dedicated free-tier key; the budget ledger controls this application, not other users of a key. Revalidate rates before changing the model.

Limit AI intake to 4 per IP/hour, reports 30 per IP/hour and lead forms 5 per IP/hour. A honeypot, email length validation, bounded request payload and strict schema reduce malformed and spam submissions. Remote errors fail closed. Only a trusted proxy may provide IP forwarding; on Render the visitor address comes from the header Cloudflare sets. Resend delivery is attempted once after lead storage and failures are shown to the user.

## 10,000 reports/day

Use connection-aware Postgres pooling and CDN-cache public report images and metadata; archive old counters periodically. Index report ID and lead report_id. Add an asynchronous email outbox with idempotency keys, retries, and explicit status, plus monitoring for intake availability, estimate completion, acquisition and email delivery. The cost engine is tiny and parallelizable; the global intake cap intentionally remains restrictive until a separate budget decision is made. Increase the database and web capacity based on measured latency and traffic. Add a real evaluation fixture corpus for capability claims and regularly refresh published prices. 

