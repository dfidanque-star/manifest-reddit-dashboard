<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Instructions

## Package Manager

Use **npm**: `npm install`, `npm run dev`, `npm run build`

AI commits MUST include:
```
Co-Authored-By: <your name> <your email>
```

## Stack

- **Next.js 16** (App Router, Turbopack) + **Tailwind CSS v4** (`@import "tailwindcss"` not `@tailwind`)
- **Neon Postgres** via `@neondatabase/serverless` — direct SQL, no ORM
- **Apify Reddit Scraper** (`trudax/reddit-scraper`) via `apify-client`
- Deployed on **Vercel** (Hobby plan)

## Architecture

```
User clicks "Refresh Now"
  → POST /api/scrape (starts 2 Apify runs, registers webhooks)
  → Apify finishes → POST /api/webhook (upserts data, revalidates cache)
  → Next page load reads cached data from Neon
```

## Key Files

| Path | Purpose |
|------|---------|
| `lib/apify.ts` | Start Apify runs, fetch datasets |
| `lib/queries.ts` | All SQL (reads, upserts, scrape_log) |
| `lib/db.ts` | Neon connection |
| `lib/types.ts` | Post, Comment, ScrapeLog, Apify types |
| `lib/constants.ts` | Subreddit colors, date filters, helpers |
| `app/api/scrape/route.ts` | Trigger scrape |
| `app/api/webhook/route.ts` | Receive Apify results, write to DB |
| `app/page.tsx` | Server component with `unstable_cache` |
| `app/components/dashboard-shell.tsx` | Client component, all interactive state |
| `scripts/migrate.sql` | Database DDL |

## Key Conventions

- **Caching**: `unstable_cache` with tag `"dashboard-data"`, busted via `revalidateTag` in webhook
- **Tailwind v4**: Use `@import "tailwindcss"` in `globals.css`, not `@tailwind` directives
- **Apify on Vercel**: `apify-client` requires `serverExternalPackages` and `outputFileTracingIncludes` in `next.config.ts` due to dynamic requires
- **No auth**: Personal dashboard, single user
- **No ORM**: Direct SQL via neon tagged template literals — no SQL injection risk

## Environment Variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `DATABASE_URL` | Vercel Marketplace (auto-injected) | Neon Postgres connection string |
| `APIFY_API_TOKEN` | Vercel env (manual) | Apify API authentication |
| `WEBHOOK_SECRET` | Vercel env (optional) | Validate Apify webhook requests |

## Specs & Plans

- Design spec: `docs/superpowers/specs/2026-03-25-reddit-dashboard-design.md`
- Implementation plan: `docs/superpowers/plans/2026-03-25-reddit-dashboard.md`
- Original HTML reference: `reference/dashboard-reference.html`
