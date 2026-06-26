# Hotel Management System — Design

**Date:** 2026-06-26
**Type:** Portfolio piece
**Deliverable for this cycle:** Scaffold + schema (folder structure, Prisma schema, seed, auth config, shadcn installed, stub pages/routes). Feature implementation comes in later cycles.

## Goal

A staff-facing hotel management dashboard, built to showcase fullstack
Next.js work in a portfolio. Receptionists and admins log in and manage
rooms, reservations, guests, and billing. Guests are data records, not
users — there is no guest-facing portal.

## Stack

- Next.js 14 (App Router) + TypeScript
- Backend: Next.js Route Handlers (`app/api/*`) — single fullstack app, no separate service
- PostgreSQL + Prisma
- UI: shadcn/ui + Tailwind
- Auth: Auth.js (NextAuth) credentials provider, staff only

## Location

New separate folder/repo, sibling to the portfolio app:
`/Users/natthapon007/Desktop/portfolio-project/hotel-management-system`

## Data Model (Prisma)

- **Staff** — `id`, `email` (unique), `passwordHash`, `name`, `role` (`ADMIN` | `RECEPTIONIST`), timestamps
- **RoomType** — `id`, `name`, `basePrice` (Decimal), `capacity` (Int)
- **Room** — `id`, `number` (unique), `roomTypeId` → RoomType, `status` (`CLEAN` | `OCCUPIED` | `MAINTENANCE`)
- **Guest** — `id`, `name`, `email`, `phone`
- **Reservation** — `id`, `guestId` → Guest, `roomId` → Room, `checkIn` (Date), `checkOut` (Date), `status` (`BOOKED` | `CHECKED_IN` | `CHECKED_OUT` | `CANCELLED`), timestamps
- **Invoice** — `id`, `reservationId` → Reservation (unique), `amount` (Decimal), `paid` (Bool, default false), `lines` (JSON: array of `{ label, amount }`)

Enums: `Role`, `RoomStatus`, `ReservationStatus`.

### Availability rule

A room is available for `[checkIn, checkOut)` if there is no overlapping
reservation on that room whose status is not `CANCELLED`. Overlap test:
`existing.checkIn < requested.checkOut AND existing.checkOut > requested.checkIn`.
Computed by query at request time — no separate calendar/availability table.

## Folder Structure

```
hotel-management-system/
  app/
    (auth)/
      login/page.tsx
    dashboard/
      layout.tsx
      page.tsx
      rooms/page.tsx
      reservations/page.tsx
      guests/page.tsx
      billing/page.tsx
    api/
      auth/[...nextauth]/route.ts
      rooms/route.ts
      reservations/route.ts
      guests/route.ts
      invoices/route.ts
    layout.tsx
    globals.css
  components/
    ui/            # shadcn components
    (app components)
  lib/
    db.ts          # Prisma client singleton
    auth.ts        # Auth.js config
    validations.ts # zod schemas
  prisma/
    schema.prisma
    seed.ts
  .env.example
  package.json
  tsconfig.json
  tailwind.config.ts
  components.json
  README.md
```

## Auth

- Auth.js credentials provider. Staff log in with email + password.
- Passwords hashed with bcrypt. Seed creates one ADMIN and one RECEPTIONIST.
- `/dashboard/*` gated by middleware — unauthenticated → `/login`.
- Roles available for later use (admin-only actions); not enforced beyond
  login in the scaffold stage.

## Stub Behavior (this cycle)

- Each dashboard page renders its heading + a placeholder ("Rooms — coming
  soon") so the shell is navigable.
- Each API route returns `501 Not Implemented` (or a TODO stub) so the
  surface exists without fake logic.
- `db.ts`, `auth.ts`, schema, and seed are real and working: `prisma
  migrate` + `prisma db seed` run clean, login works.

## Scope Cuts (YAGNI)

- No guest-facing booking portal
- No online payments — invoice `paid` is a manual toggle
- No email/notifications
- No multi-property support
- No reporting/analytics
- Full feature logic for the 4 modules deferred to later plans

## Success Criteria (scaffold cycle)

1. `npm install` succeeds.
2. `prisma migrate dev` creates the schema against a local Postgres.
3. `prisma db seed` inserts room types, rooms, guests, and staff accounts.
4. App boots; login with a seeded staff account reaches `/dashboard`.
5. All dashboard routes navigable; all API routes resolve (stubbed).
6. `tsc` passes, no type errors.
