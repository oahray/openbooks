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
- Role-based permissions (Owner, Treasurer, Auditor, Member)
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
├─ app/                # Next.js app router pages
├─ components/         # Shared UI components (shadcn/ui based)
├─ lib/                # Supabase client, helpers, utils
├─ supabase/           # Database migrations, policies, SQL
│  ├─ migrations/
│  └─ seed/            # Local seed scripts
├─ public/             # Static assets
├─ .env.local          # Supabase keys, Postmark token, etc.
├─ package.json
└─ README.md
```

---

## Getting Started

### Prerequisites
- Node.js (>=18)
- pnpm or npm
- Supabase account

### Setup
1. Clone the repo
   ```bash
   git clone https://github.com/yourusername/openbooks.git
   cd openbooks
   ```

2. Install dependencies
   ```bash
   pnpm install
   ```

3. Copy `.env.example` to `.env.local` and fill in:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   POSTMARK_API_KEY=...
   ```

4. Start dev server
   ```bash
   pnpm dev -p 3579
   ```

5. Visit http://localhost:3579

---

## Development Notes
- Supabase migrations live in `/supabase/migrations`.
- Use `supabase db push` to apply schema locally.
- Role-based access is enforced with RLS policies.
- Components are styled with Tailwind and shadcn/ui; theming (colors, typography) can be customized in `tailwind.config.ts`.
- **Seeding:** for local dev, you can seed an Owner + Treasurer member into a test org. Example script in `/supabase/seed/seed_members.sql`:
  ```sql
  insert into orgs (id, name, base_currency)
  values ('00000000-0000-0000-0000-000000000001', 'Dev Org', 'USD')
  on conflict do nothing;

  insert into members (org_id, user_id, role, accepted_at)
  values
    ('00000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Owner', now()),
    ('00000000-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'Treasurer', now())
  on conflict do nothing;
  ```
  Replace the `user_id` values with IDs from your local `auth.users` table (check via `supabase.auth.admin.listUsers`).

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
