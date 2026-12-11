# Instantly Campaign Dashboard

A read-only, client-side dashboard for Instantly.ai campaign analytics. No login screen, no settings — it reads your campaigns and their analytics straight from the Instantly API v2 and renders them.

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
   VITE_INSTANTLY_API_KEY=your_instantly_api_key_here
   ```

   Generate a key from your Instantly workspace settings. `.env.local` is git-ignored.

3. Run the dev server:

   ```sh
   npm run dev
   ```

4. Build for production:

   ```sh
   npm run build
   npm run preview
   ```

If the key is missing, or the API rejects it (401), the app shows a full-page error instead of a broken dashboard.

## What it does

- **Top summary bar** (sticky) — aggregates initial sends, opens, open rate, replies, reply rate, bounces, and bounce rate across whichever campaigns you've checked.
- **Campaign cards** — name, status badge, and three quick stats (initial sent / opened / bounced) per campaign, with status filter pills (All / Active / Paused / Completed / Draft) and a checkbox that feeds the summary bar without opening the detail panel.
- **Detail panel** — click a card body (not its checkbox) to slide in the full breakdown: sent (initial + total), opens, clicks, replies, bounces (all with rates), leads, and opportunity data.
- Dark/light theme toggle, persisted in `localStorage`, defaulting to dark.

## Notes on the data

- **"Initial emails sent"** is computed from `GET /campaigns/analytics/steps` (step `"1"`, summed across A/B variants) — Instantly's step-level breakdown is what distinguishes a first-touch send from a follow-up. If that endpoint fails for a campaign, the dashboard falls back to its total `emails_sent_count` and labels the number "approximate" in the detail panel.
- **"Opened"** uses Instantly's unique-open counts (`open_count_unique`), not raw open events, so one lead opening an email three times still counts once.
- Campaign status is Instantly's numeric status code; "Running Subsequences" is treated as Active, and the unhealthy/suspended error states show their own red badge (visible under "All", not under any one filter pill).

## About the API proxy (CORS)

Instantly's API sends no `Access-Control-Allow-Origin` header, so the browser blocks a direct `fetch()` to `https://api.instantly.ai` before the request ever goes out — this is true regardless of whether the key is valid, and shows up as a generic "Failed to fetch" network error rather than a 401. There is no request header or fetch option that works around it; the browser enforces this unconditionally.

The app works around it with a same-origin proxy, configured in `vite.config.js` (`server.proxy` / `preview.proxy`): the browser calls `/instantly-api/*` on the dev server's own origin (no CORS involved), and Vite forwards that to `https://api.instantly.ai` server-to-server, where CORS doesn't apply. `src/lib/instantlyApi.js` targets `/instantly-api` for this reason — it is not calling Instantly's domain directly.

This proxy only exists under `vite dev` and `vite preview`. **A static production deploy (Netlify, Vercel static, GitHub Pages, S3, etc.) has no server to proxy through, so the dashboard won't be able to reach the API once deployed that way** — it would hit the same CORS block in production. To ship this beyond local use, add an equivalent passthrough at the hosting layer: a Vercel/Netlify Edge or serverless function, or a Cloudflare Worker, that forwards `GET` requests to `https://api.instantly.ai/api/v2/*` with the `Authorization` header attached server-side. That keeps the API key off the client too, which a build-time `VITE_*` env var does not — it's bundled into the shipped JS and visible to anyone who opens dev tools.
