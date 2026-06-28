# Hotel Management System

Staff-facing hotel management dashboard. Next.js 14 fullstack, PostgreSQL + Prisma 7, Auth.js (NextAuth v5), shadcn/ui.

> Scaffold stage. Schema, seed, and auth are functional. Dashboard pages and API routes are stubs; module features (rooms, reservations, guests, billing) come in later cycles.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Generate an auth secret into `.env.local`:
   ```bash
   printf 'AUTH_SECRET="%s"\n' "$(openssl rand -base64 33)" > .env.local
   ```
4. Create the database (e.g. Homebrew Postgres): `createdb hms`
5. `npx prisma migrate dev`
6. `npm run db:seed`
7. `npm run dev`

## Login (For test purpose)

- Admin: `admin@hms.test` / `password123`
- Receptionist: `recep@hms.test` / `password123`

## Stack notes

- **Prisma 7** uses driver adapters (`@prisma/adapter-pg`) and reads `DATABASE_URL` via `prisma.config.ts`. The client is generated to `app/generated/prisma` (gitignored — run `npx prisma generate` after install).
- **Auth.js** is split: `auth.config.ts` is edge-safe (used by `middleware.ts`); `lib/auth.ts` adds the Credentials provider with database access for Node.
- **shadcn/ui** is pinned to the Tailwind v3 theme (HSL variables in `app/globals.css` + `tailwind.config.ts`).
