# Trimline

Trimline is a free LLM cost optimizer for engineering leads and founders who need to understand and reduce API spend. It compares eligible models and provider pricing levers, generates a cost report, and gives teams a private contact form and a public share link.

**Deployment URL:** https://trimline-iis4.onrender.com (free plan: the first visit after a quiet spell can take up to a minute)

**Demo video:** https://drive.google.com/file/d/1WfqxfSyw6vY_SDyQKYl7O3ZsnR0AyD5C/view?usp=sharing

## Screenshots

![Landing](docs/screenshots/01-landing.png)

![Workload editor](docs/screenshots/02-workloads.png)

![Results](docs/screenshots/03-results.png)

![Mobile results](docs/screenshots/04-mobile-results.png)

## Quick start

Requires Node.js 22.13+ and npm.

```sh
npm ci
npm start
```

Open http://localhost:3000. For configuration copy .env.example to .env, fill in the values, and use:

```sh
node --env-file=.env --experimental-strip-types src/server.ts
```

Manual mode works immediately with SQLite. Production needs a database: any Postgres `DATABASE_URL` (tables are created on first use), or Supabase after running supabase/schema.sql in its SQL editor. Use a dedicated **free-tier** Google AI Studio API key for GEMINI_API_KEY. Optional Resend transactional email requires RESEND_API_KEY and a verified EMAIL_FROM. PUBLIC_ORIGIN must be the actual public HTTPS URL; PORT is supplied by the host. TRUST_PROXY=1 only behind a verified single-hop reverse proxy that replaces forwarded headers. Production without Supabase fails closed. Keep secrets in host environment variables.

## Deploy

[Deploy to Render](https://render.com/deploy?repo=https://github.com/KaartikeyKusshwaha/Meterline-LLM-Cost-Optimizer): `render.yaml` creates the web service and a Postgres database and connects them. Add `GEMINI_API_KEY` and, for email, `RESEND_API_KEY` and `EMAIL_FROM` if wanted. Render's free web service sleeps when idle, and its free database expires after 30 days.

### Vercel

`vercel.json` routes every request to `api/index.ts`. Connect a Neon database from the Vercel Marketplace (it sets `DATABASE_URL`; tables are created on first use), add `GEMINI_API_KEY` and, for email, `RESEND_API_KEY` and `EMAIL_FROM` in the project settings, then run `vercel deploy --prod`.

## Check

```sh
npm run lint
npm run type-check
npm test
```

## Decisions

1. Native HTML/CSS and JS for the client, TypeScript for backend and engine. The small app needs no heavy client runtime, reducing bandwidth and complexity.
2. Deterministic cost arithmetic keeps the output reproducible. AI only structures input.
3. Record price and quality sources directly in the model catalog so a report can link to the price.
4. Model replacement and routing are competing scenarios. Apply eligible cache and batch savings after traffic allocation.
5. Generate an anonymous report before requesting contact information. Store report snapshots separately from leads, so someone sharing a URL can never expose email through the public report data.

## Status

Report creation, Postgres storage, sharing, generated PNG, lead capture, live Gemini intake and its fallback are tested on the live site, where the landing page scores 100 for mobile Performance, Accessibility and Best Practices (docs/lighthouse-render.json). Feedback from three people who tried it is in CUSTOMER_CONVERSATIONS.md, with the changes it led to. The Supabase option is untested. The report email was delivered through Resend; without a verified domain, Resend delivers only to the account owner, so other visitors' leads are saved but not emailed. DeepSeek currently offers two direct inference model IDs; both are included.

Meterline is fictional and the 20% capacity discount is an assignment assumption.


