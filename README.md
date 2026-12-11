# Instantly Campaign Dashboard

A read-only dashboard for Instantly.ai campaign analytics. No login screen, no settings — it reads your campaigns and their analytics straight from the Instantly API v2 and renders them.

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env.local` and add your Instantly API key:

   ```sh
   cp .env.example .env.local
   ```

   ```
   INSTANTLY_API_KEY=your_instantly_api_key_here
   ```

   Generate a key from your Instantly workspace settings. `.env.local` is git-ignored. Note there's no `VITE_` prefix — see **Why there's a server-side proxy** below for why that matters.

3. Run the dev server:

   ```sh
   npm run dev
   ```

4. Build for production:

   ```sh
   npm run build
   npm run preview
   ```

If the key is missing or invalid, the app shows a full-page error instead of a broken dashboard.

## What it does

- **Top summary bar** (sticky) — aggregates initial sends, unique opens, unique human replies, and bounces (each with a rate) across whichever campaigns you've checked.
- **Campaign cards** — name, status badge, and three quick stats (initial sent / opened / bounced) per campaign. A checkbox feeds the summary bar without opening the detail panel; clicking the card body does. Filter pills (All / Active / Paused / Completed / Draft) and a name search narrow the grid; 9 cards per page.
- **Detail panel** — the full breakdown: sending (initial vs. total sent), opens & clicks (unique and total, with rates), replies split into human vs. automated (unique and total for each), deliverability (bounces, unsubscribes), and lead counts.
- Dark/light theme toggle, persisted in `localStorage`, defaulting to dark.

## Notes on the data

- **"Initial sent"** is `new_leads_contacted_count` from the bulk analytics call — the count of distinct leads who got the first-step email. It is *not* `contacted_count`, despite that field's own description ("leads for whom the sequence has started") sounding like the same thing: checked across every campaign in a real workspace, `contacted_count` turned out to match total emails sent (follow-ups included) on completed/reused campaigns rather than the lead count, while `new_leads_contacted_count` matched `leads_count` exactly every time. Both are plain fields from the one bulk `/campaigns/analytics` call — no extra per-campaign request needed.
- **"Opened"** and **the summary bar's "Human replies"** use Instantly's unique counts (`open_count_unique`, `reply_count_unique`), not raw event counts, so one lead opening an email (or replying) more than once still counts as one. The detail panel shows both the unique and total figure side by side for opens, clicks, and each reply category.
- **Human vs. automated replies** are two different counters Instantly tracks separately: `reply_count`/`reply_count_unique` exclude automatic replies (out-of-office, auto-reply, etc.), which are counted on their own via `reply_count_automatic`/`reply_count_automatic_unique`. The detail panel shows all four.
- Note that none of this is necessarily the same number as a lead's CRM status/category in Instantly's own Leads view (e.g. "Interested") — that's a separate, manually-adjustable classification, not a raw reply-event count, and can disagree with the analytics numbers for a given lead.
- Campaign status is Instantly's numeric status code; "Running Subsequences" is treated as Active, and the unhealthy/suspended error states show their own red badge (visible under "All", not under any one filter pill).
- Campaigns are sorted newest-created first.
- There's no "Conversions" figure — Instantly's own analytics API doesn't expose that field, only `total_opportunities`/`total_opportunity_value`, which aren't shown here (not needed for this dashboard).

## Why there's a server-side proxy

Instantly's API sends no `Access-Control-Allow-Origin` header, so a browser blocks any direct `fetch()` to `https://api.instantly.ai` before the request even goes out — true regardless of whether the key is valid, and it shows up as a generic "Failed to fetch" rather than a 401. No request header or fetch option works around this; it's enforced unconditionally by the browser.

So the client never calls Instantly directly. It calls `/api/instantly/*` on its own origin, and a same-origin proxy forwards that to `https://api.instantly.ai/api/v2/*` server-to-server (where CORS doesn't apply), **attaching the `Authorization` header itself** from `INSTANTLY_API_KEY`. The client (`src/lib/instantlyApi.js`) never sees or sends the key — that's also why the env var has no `VITE_` prefix: that prefix is specifically what tells Vite to bundle a variable into the shipped client JS, which is the opposite of what we want for a secret.

There are two copies of this proxy, doing the same thing, for the two places this runs:

- **Local dev/preview** — `vite.config.js` configures Vite's own dev/preview server proxy, reading `INSTANTLY_API_KEY` via `loadEnv` (Node-side, never exposed to client code) and injecting the header on every proxied request.
- **Production (Vercel)** — `api/instantly/[...path].js` is a Vercel serverless function doing the equivalent: read `INSTANTLY_API_KEY` from the server environment, forward the request to Instantly with the header attached, return the response.

**Deploying somewhere other than Vercel** needs an equivalent passthrough at that host (a Netlify Function, Cloudflare Pages Function, etc.) — a static-only host (GitHub Pages, S3, Vercel/Netlify's plain static mode) has no server to run this on, so the dashboard won't be able to reach the API at all without one.

**On Vercel specifically:** set `INSTANTLY_API_KEY` (not `VITE_INSTANTLY_API_KEY`) in the project's Environment Variables — the function reads it server-side, same as local dev. If you see a 404 on every request after deploying, check that `api/instantly/[...path].js` was actually deployed as a function (it should be auto-detected from its location under `/api`) and that the env var is named correctly.
