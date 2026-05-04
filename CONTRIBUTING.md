# Contributing to OpenBooks

Thanks for taking the time to contribute.

## Ground rules

- **Be kind and constructive.** Assume good intent.
- **Keep PRs focused.** Small, reviewable changes > large refactors.
- **Avoid secrets.** Never commit keys/tokens (anything from `.env*`).
- Follow the project [Code of Conduct](CODE_OF_CONDUCT.md).

## Development setup

### Prerequisites

- Node.js (>=18)
- `pnpm`
- Supabase CLI (recommended for local development)

### Install

```bash
pnpm install
```

### Configure env

Copy `.env.example` → `apps/web/.env.local` and fill in values.

### Local database (recommended)

From the repo root:

```bash
supabase start
pnpm db:reset
```

### Run the web app

From the repo root:

```bash
pnpm dev
```

The web app runs at `http://localhost:3579`.

## Quality checks

### Lint

```bash
pnpm lint
```

### Build

```bash
pnpm build
```

## Database changes (Supabase)

- **Migrations live in** `supabase/migrations/`.
- Prefer additive, forward-only migrations.
- Include indexes/policies/RLS changes alongside schema changes when needed.

If you’re changing the database schema, include:

- **Migration file(s)**
- **A short note in the PR** on how to verify the change locally

## Pull requests

### Before opening a PR

- Run `pnpm lint`
- Make sure new UI is usable on **mobile and desktop**
- Add/adjust copy and empty states where needed

### PR description

Please include:

- **Summary**: what changed and why
- **Test plan**: commands run + manual steps
- **Screenshots** (for UI changes)

## Reporting bugs / requesting features

Use the GitHub issue templates (Bug / Feature) so we get consistent repro steps and context.

