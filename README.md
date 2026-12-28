# Relay CRM

A full-stack B2B sales CRM & revenue operations workspace built with **Next.js 16 (App Router, TypeScript, Tailwind CSS v4)**, **Prisma**, **Supabase PostgreSQL**, **Supabase Auth**, and deployed on **Netlify**.

## Features

- **Revenue Command Center (`/`)** — Live KPI cards, quarterly quota attainment bar, 6-month Closed Won vs. Forecast trend chart, stage breakdown, team leaderboard, closing-soon deals, upcoming tasks, and recent activity.
- **Revenue Analytics (`/analytics`)** — Stage funnel & average deal values, lead source conversion rates, rep performance table, industry breakdown, and closed-lost reason tracking.
- **Visual Sales Pipeline (`/pipeline`)** — Drag-and-drop Kanban board across 6 stages with optimistic updates, sorting, tags, next steps, closed-lost reasons, list view toggle, CSV export, and a rich slide-over Deal Detail Drawer.
- **Contacts & Companies (`/contacts`, `/companies`)** — Searchable & filterable directories with dedicated detail pages, bulk contact actions, CSV import/export, account pipeline rollups, and integrated activity timelines.
- **Tasks & Follow-Ups (`/tasks`)** — List and monthly Calendar views, inline quick-add, overdue/today/upcoming filters, and automatic timeline logging on completion.
- **Email Templates & Composer (`/emails`)** — Reusable templates across 5 categories with dynamic merge variables (`{{firstName}}`, `{{company}}`, `{{dealTitle}}`, `{{dealValue}}`, `{{owner}}`), live preview, copy/mailto, and auto-logging.
- **Global Activity Feed (`/activities`)** — Searchable, filterable stream of calls, emails, meetings, notes, stage moves, and completed tasks.
- **Workspace Settings (`/settings`)** — Revenue quotas, default owner, Light/Dark mode, and CSV import/export.
- **Supabase Auth (`/login`)** — Protected routes & API endpoints via Next.js 16 `src/proxy.ts` (`@supabase/ssr`), email/password sign-in & sign-up, confirmation callback, and sign-out.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase PostgreSQL password and keys:
   ```env
   DATABASE_URL="postgresql://postgres.<ref>:<password>@<region>.pooler.supabase.com:6543/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.<ref>:<password>@<region>.pooler.supabase.com:5432/postgres"
   NEXT_PUBLIC_SUPABASE_URL="https://<ref>.supabase.co"
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_..."
   ```
3. Generate Prisma client, push schema, and seed sample data:
   ```bash
   npx prisma generate
   npm run db:push
   npm run db:seed
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local dev server
- `npm run build` — Run `prisma generate && next build`
- `npm run lint` — Run ESLint
- `npm run db:push` — Sync Prisma schema to PostgreSQL
- `npm run db:seed` — Seed realistic B2B sales sample data
- `npm run db:studio` — Open Prisma Studio

> **Windows PowerShell tip:** If script execution policy blocks `npm`, use `npm.cmd` and `npx.cmd`.
