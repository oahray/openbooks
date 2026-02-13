# OpenBooks

OpenBooks is a community budget tracker for small orgs (small fund-raisers, estates, clubs, co‑operatives). It helps keep finances transparent and accountable with role-based access, multi-currency support, receipts, and optional public pages.

---

## Tech Stack
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui
- **Backend:** Supabase (Postgres, Auth with RLS, Storage)
- **APIs/Jobs:** Supabase Edge Functions
- **Notifications:** Postmark (email)
- **Analytics:** PostHog
- **Error Tracking:** Sentry

---

## Target Features (MVP)
- Multi-tenant orgs, private by default
- Role-based permissions (Owner, Admin, Treasurer, Auditor, Member)
- Funds & categories (income/expense)
- Multi-currency with base currency and manual FX rates
- Transactions with draft → review → approved lifecycle
- Attachments (receipt uploads)
- Reports: balances, monthly summaries, CSV export
- Audit trail (append-only)
- Optional public read-only page (aggregated, no sensitive data)

---

## Project Structure
```
openbooks/
├─ apps/
│  └─ web/             # Next.js app (App Router) + UI
│     ├─ app/
│     ├─ components/
│     ├─ lib/
│     ├─ styles/
│     └─ .env.local    # Local env (do not commit)
├─ supabase/           # Supabase CLI project (migrations, seeds, edge functions)
│  ├─ migrations/
│  ├─ seeds/
│  └─ functions/
├─ package.json        # Workspace scripts (pnpm)
├─ pnpm-workspace.yaml
└─ README.md
```

---

## Getting Started

### Prerequisites
- Node.js (>=18)
- pnpm
- Supabase account (for a hosted project)
- Supabase CLI (for local development) — `https://supabase.com/docs/guides/local-development/cli/getting-started`

### Setup
1. Clone the repo
   ```bash
   git clone https://github.com/oahray/openbooks.git
   cd openbooks
   ```

2. Install dependencies
   ```bash
   pnpm install
   ```

3. Configure env

   Copy `.env.example` → `apps/web/.env.local` and fill in the values you’re using:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   # Optional integrations (only if you enable them)
   POSTMARK_API_KEY=...
   POSTHOG_API_KEY=...
   SENTRY_DSN=...
   # Early-access signup abuse protection (landing page): get keys at https://dash.cloudflare.com/?to=/:account/turnstile
   # NEXT_PUBLIC_TURNSTILE_SITE_KEY=...
   # TURNSTILE_SECRET_KEY=...
   ```

4. (Recommended) Start local Supabase + run migrations/seeds

   ```bash
   supabase start
   pnpm db:reset
   ```

   This uses the Supabase project in `supabase/` and will apply migrations + seed data.

5. Start the dev server
   ```bash
   pnpm dev
   ```
   Note: the root `pnpm dev` script runs the web app on port **3579** by default.

6. Visit `http://localhost:3579`

---

## Keepalive (Supabase free tier)

On the free tier, Supabase can pause your project after inactivity. A GitHub Actions workflow (`.github/workflows/keepalive.yml`) pings your deployed app(s) every 3 days so the project stays active.

**Setup:** After deploying, add repository secrets (and optional app env):

- **`KEEPALIVE_URL`** — Keepalive URL (if you have your production app on the free tier), e.g. `https://your-app.vercel.app/api/keepalive`
- **`KEEPALIVE_URL_STAGING`** — (Optional) Staging/sandbox keepalive URL
- **`KEEPALIVE_SECRET`** — (Recommended) Shared secret so only your workflow can call the endpoint. Set the same value in your app’s env (e.g. `KEEPALIVE_SECRET` on your host, like Vercel). The workflow sends it as `Authorization: Bearer <secret>`. This is recommended, since the endpoint is public and can be guessed.

The workflow runs on schedule and on manual trigger from the Actions tab.

---

## Roadmap
- [ ] CSV import (mapping UI)
- [ ] Budgeting v1
- [ ] Quick-add camera flow (mobile)
- [ ] Optical Character Recognition (OCR) for receipts
- [ ] Recurring transactions

---

## License
MIT © 2025 Oare Arene
