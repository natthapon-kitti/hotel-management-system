# Hotel Management System — Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up a runnable, navigable scaffold for a staff-facing Hotel Management System — folder structure, real Prisma schema + seed, working Auth.js login, shadcn installed, stub pages and API routes.

**Architecture:** Single Next.js 14 (App Router) fullstack app. Backend is Next.js Route Handlers. PostgreSQL via Prisma. Auth.js credentials provider gates `/dashboard`. Feature logic for the four modules (rooms, reservations, guests, billing) is deferred — pages and API routes are stubs in this cycle.

**Tech Stack:** Next.js 14, TypeScript, Prisma, PostgreSQL, Auth.js (NextAuth v5), shadcn/ui, Tailwind, zod, bcryptjs.

## Global Constraints

- Project lives at `/Users/natthapon007/Desktop/portfolio-project/hotel-management-system` — a NEW separate folder and git repo, sibling to `my-app`.
- Next.js 14 App Router, TypeScript strict.
- Staff-facing only. Guests are data records, never auth users.
- Latest stable npm packages — this is a fresh project, no inherited version pins.
- Scaffold cycle: dashboard pages render heading + placeholder; API routes return `501`. Schema, seed, db client, and auth are real and working.
- `tsc` must pass with no errors at the end.

---

### Task 1: Initialize Next.js project

**Files:**
- Create: entire `hotel-management-system/` scaffold via `create-next-app`

**Interfaces:**
- Produces: a runnable Next.js 14 app with TypeScript, Tailwind, App Router, `@/*` import alias at `hotel-management-system/`.

- [ ] **Step 1: Scaffold the app**

Run from `/Users/natthapon007/Desktop/portfolio-project`:

```bash
npx create-next-app@14 hotel-management-system \
  --typescript --tailwind --app --src-dir=false \
  --import-alias "@/*" --eslint --no-turbopack
```

Accept defaults for any remaining prompts.

- [ ] **Step 2: Verify it boots**

```bash
cd hotel-management-system
npm run dev
```

Expected: dev server starts, `http://localhost:3000` serves the default Next.js page. Stop the server (Ctrl-C).

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js 14 app"
```

(`create-next-app` initializes git; if not, run `git init` first.)

---

### Task 2: Install dependencies

**Files:**
- Modify: `package.json`

**Interfaces:**
- Produces: `prisma`, `@prisma/client`, `next-auth@beta`, `bcryptjs`, `@types/bcryptjs`, `zod` available.

- [ ] **Step 1: Install runtime + dev deps**

```bash
npm install @prisma/client next-auth@beta bcryptjs zod
npm install -D prisma @types/bcryptjs
```

- [ ] **Step 2: Verify install**

Run: `npx prisma --version`
Expected: prints Prisma CLI version, no error.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add prisma, next-auth, bcryptjs, zod"
```

---

### Task 3: Prisma schema + database

**Files:**
- Create: `prisma/schema.prisma`
- Create: `.env`
- Create: `.env.example`

**Interfaces:**
- Produces: models `Staff`, `RoomType`, `Room`, `Guest`, `Reservation`, `Invoice`; enums `Role`, `RoomStatus`, `ReservationStatus`. A generated Prisma client.

- [ ] **Step 1: Init Prisma**

```bash
npx prisma init --datasource-provider postgresql
```

This creates `prisma/schema.prisma` and a `.env` with `DATABASE_URL`.

- [ ] **Step 2: Write the schema**

Replace `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  RECEPTIONIST
}

enum RoomStatus {
  CLEAN
  OCCUPIED
  MAINTENANCE
}

enum ReservationStatus {
  BOOKED
  CHECKED_IN
  CHECKED_OUT
  CANCELLED
}

model Staff {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String
  role         Role     @default(RECEPTIONIST)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model RoomType {
  id        String   @id @default(cuid())
  name      String   @unique
  basePrice Decimal
  capacity  Int
  rooms     Room[]
}

model Room {
  id         String        @id @default(cuid())
  number     String        @unique
  roomTypeId String
  roomType   RoomType      @relation(fields: [roomTypeId], references: [id])
  status     RoomStatus    @default(CLEAN)
  reservations Reservation[]
}

model Guest {
  id           String        @id @default(cuid())
  name         String
  email        String?
  phone        String?
  reservations Reservation[]
}

model Reservation {
  id        String            @id @default(cuid())
  guestId   String
  guest     Guest             @relation(fields: [guestId], references: [id])
  roomId    String
  room      Room              @relation(fields: [roomId], references: [id])
  checkIn   DateTime
  checkOut  DateTime
  status    ReservationStatus @default(BOOKED)
  invoice   Invoice?
  createdAt DateTime          @default(now())
  updatedAt DateTime          @updatedAt
}

model Invoice {
  id            String      @id @default(cuid())
  reservationId String      @unique
  reservation   Reservation @relation(fields: [reservationId], references: [id])
  amount        Decimal
  paid          Boolean     @default(false)
  lines         Json
  createdAt     DateTime    @default(now())
}
```

- [ ] **Step 3: Set DATABASE_URL**

Edit `.env` so `DATABASE_URL` points at a local Postgres database, e.g.:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hms?schema=public"
```

Ensure a local Postgres is running with a `hms` database (create it: `createdb hms`).

- [ ] **Step 4: Create .env.example**

Write `.env.example` (no secrets):

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/hms?schema=public"
AUTH_SECRET="generate-with-npx-auth-secret"
```

- [ ] **Step 5: Run migration**

```bash
npx prisma migrate dev --name init
```

Expected: migration applied, `prisma/migrations/` created, client generated, no error.

- [ ] **Step 6: Verify schema in DB**

Run: `npx prisma studio` (opens browser) OR `npx prisma db pull --print` and confirm tables exist. Close studio.

- [ ] **Step 7: Commit**

```bash
git add prisma/schema.prisma prisma/migrations .env.example
git commit -m "feat: add Prisma schema and initial migration"
```

(`.env` stays gitignored — `create-next-app`/`prisma init` add it.)

---

### Task 4: Prisma client singleton

**Files:**
- Create: `lib/db.ts`

**Interfaces:**
- Produces: `import { db } from "@/lib/db"` — a singleton `PrismaClient` safe under Next.js dev hot-reload.

- [ ] **Step 1: Write the singleton**

Create `lib/db.ts`:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
```

- [ ] **Step 2: Verify it imports**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/db.ts
git commit -m "feat: add Prisma client singleton"
```

---

### Task 5: Seed script

**Files:**
- Create: `prisma/seed.ts`
- Modify: `package.json` (add `prisma.seed` config + `db:seed` script)

**Interfaces:**
- Consumes: Prisma models from Task 3, `bcryptjs`.
- Produces: seeded room types, rooms, guests, and two staff accounts (`admin@hms.test` / ADMIN, `recep@hms.test` / RECEPTIONIST), both password `password123`.

- [ ] **Step 1: Write the seed**

Create `prisma/seed.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  await db.staff.upsert({
    where: { email: "admin@hms.test" },
    update: {},
    create: { email: "admin@hms.test", name: "Admin", role: "ADMIN", passwordHash },
  });
  await db.staff.upsert({
    where: { email: "recep@hms.test" },
    update: {},
    create: { email: "recep@hms.test", name: "Receptionist", role: "RECEPTIONIST", passwordHash },
  });

  const standard = await db.roomType.upsert({
    where: { name: "Standard" },
    update: {},
    create: { name: "Standard", basePrice: 80, capacity: 2 },
  });
  const deluxe = await db.roomType.upsert({
    where: { name: "Deluxe" },
    update: {},
    create: { name: "Deluxe", basePrice: 150, capacity: 3 },
  });

  for (const [number, typeId] of [
    ["101", standard.id],
    ["102", standard.id],
    ["201", deluxe.id],
  ] as const) {
    await db.room.upsert({
      where: { number },
      update: {},
      create: { number, roomTypeId: typeId },
    });
  }

  await db.guest.upsert({
    where: { id: "seed-guest-1" },
    update: {},
    create: { id: "seed-guest-1", name: "Jane Doe", email: "jane@example.com", phone: "555-0100" },
  });

  console.log("Seed complete.");
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
```

- [ ] **Step 2: Wire seed into package.json**

Add to `package.json`:

```json
"prisma": {
  "seed": "npx tsx prisma/seed.ts"
},
"scripts": {
  "db:seed": "npx tsx prisma/seed.ts"
}
```

(Merge into existing `scripts`; add `tsx`: `npm install -D tsx`.)

- [ ] **Step 3: Run the seed**

```bash
npm run db:seed
```

Expected: prints "Seed complete." with no error. Re-running is idempotent (upserts).

- [ ] **Step 4: Verify rows**

Run: `npx prisma studio`, confirm 2 staff, 2 room types, 3 rooms, 1 guest. Close studio.

- [ ] **Step 5: Commit**

```bash
git add prisma/seed.ts package.json package-lock.json
git commit -m "feat: add database seed script"
```

---

### Task 6: Auth.js setup + middleware

**Files:**
- Create: `lib/auth.ts`
- Create: `app/api/auth/[...nextauth]/route.ts`
- Create: `middleware.ts`
- Modify: `.env` (add `AUTH_SECRET`)

**Interfaces:**
- Consumes: `db` from Task 4, `Staff` model, `bcryptjs`.
- Produces: `auth`, `signIn`, `signOut`, `handlers` exports from `@/lib/auth`. Credentials login validates against `Staff.passwordHash`. `/dashboard/*` redirects to `/login` when unauthenticated.

- [ ] **Step 1: Generate AUTH_SECRET**

```bash
npx auth secret
```

This writes `AUTH_SECRET` to `.env`. (If it does not, add `AUTH_SECRET="<random>"` manually.)

- [ ] **Step 2: Write auth config**

Create `lib/auth.ts`:

```typescript
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (creds) => {
        const email = creds?.email as string | undefined;
        const password = creds?.password as string | undefined;
        if (!email || !password) return null;
        const staff = await db.staff.findUnique({ where: { email } });
        if (!staff) return null;
        const ok = await bcrypt.compare(password, staff.passwordHash);
        if (!ok) return null;
        return { id: staff.id, email: staff.email, name: staff.name, role: staff.role };
      },
    }),
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) (session.user as { role?: string }).role = token.role as string;
      return session;
    },
  },
});
```

- [ ] **Step 3: Write the route handler**

Create `app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
```

- [ ] **Step 4: Write middleware**

Create `middleware.ts` at project root:

```typescript
import { auth } from "@/lib/auth";

export default auth((req) => {
  const isOnDashboard = req.nextUrl.pathname.startsWith("/dashboard");
  if (isOnDashboard && !req.auth) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }
});

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

- [ ] **Step 5: Verify types**

Run: `npx tsc --noEmit`
Expected: no errors. (If `token.role` errors, add a `types/next-auth.d.ts` module augmentation; otherwise skip.)

- [ ] **Step 6: Commit**

```bash
git add lib/auth.ts app/api/auth .env.example middleware.ts
git commit -m "feat: add Auth.js credentials auth and dashboard middleware"
```

---

### Task 7: Login page

**Files:**
- Create: `app/(auth)/login/page.tsx`

**Interfaces:**
- Consumes: `signIn` from `@/lib/auth`.
- Produces: a `/login` page that authenticates via the credentials provider and redirects to `/dashboard` on success.

- [ ] **Step 1: Write the login page**

Create `app/(auth)/login/page.tsx`:

```typescript
import { signIn } from "@/lib/auth";

export default function LoginPage() {
  async function login(formData: FormData) {
    "use server";
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form action={login} className="flex w-80 flex-col gap-3 rounded-lg border p-6">
        <h1 className="text-xl font-semibold">HMS Staff Login</h1>
        <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
        <input name="password" type="password" placeholder="Password" required className="rounded border p-2" />
        <button type="submit" className="rounded bg-black p-2 text-white">Sign in</button>
      </form>
    </main>
  );
}
```

- [ ] **Step 2: Manually verify login**

```bash
npm run dev
```

Visit `http://localhost:3000/login`, sign in with `admin@hms.test` / `password123`.
Expected: redirect to `/dashboard` (will 404 until Task 9 — that's fine; confirm the URL changes to `/dashboard` and no auth error). Stop server.

- [ ] **Step 3: Commit**

```bash
git add "app/(auth)/login/page.tsx"
git commit -m "feat: add staff login page"
```

---

### Task 8: Install shadcn/ui

**Files:**
- Create: `components.json`, `components/ui/*`, `lib/utils.ts`

**Interfaces:**
- Produces: shadcn configured; `button` and `card` components available for dashboard stubs.

- [ ] **Step 1: Init shadcn**

```bash
npx shadcn@latest init
```

Accept defaults (style, base color, CSS variables). This creates `components.json` and `lib/utils.ts`.

- [ ] **Step 2: Add a couple of base components**

```bash
npx shadcn@latest add button card
```

- [ ] **Step 3: Verify types**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add components.json components lib/utils.ts app/globals.css tailwind.config.ts package.json package-lock.json
git commit -m "chore: set up shadcn/ui with button and card"
```

---

### Task 9: Dashboard shell + stub pages

**Files:**
- Create: `app/dashboard/layout.tsx`
- Create: `app/dashboard/page.tsx`
- Create: `app/dashboard/rooms/page.tsx`
- Create: `app/dashboard/reservations/page.tsx`
- Create: `app/dashboard/guests/page.tsx`
- Create: `app/dashboard/billing/page.tsx`

**Interfaces:**
- Consumes: `auth`, `signOut` from `@/lib/auth`.
- Produces: navigable `/dashboard` shell with sidebar links to all four modules; each module page renders a heading + "coming soon" placeholder.

- [ ] **Step 1: Write the dashboard layout**

Create `app/dashboard/layout.tsx`:

```typescript
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

const nav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/rooms", label: "Rooms" },
  { href: "/dashboard/reservations", label: "Reservations" },
  { href: "/dashboard/guests", label: "Guests" },
  { href: "/dashboard/billing", label: "Billing" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-col gap-2 border-r p-4">
        <div className="mb-4 font-semibold">HMS</div>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="rounded px-2 py-1 hover:bg-gray-100">
            {n.label}
          </Link>
        ))}
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
          className="mt-auto"
        >
          <div className="mb-2 text-sm text-gray-500">{session?.user?.email}</div>
          <button type="submit" className="text-sm underline">Sign out</button>
        </form>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Write the overview page**

Create `app/dashboard/page.tsx`:

```typescript
export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <p className="mt-2 text-gray-500">Dashboard summary — coming soon.</p>
    </div>
  );
}
```

- [ ] **Step 3: Write the four module stubs**

Create each of these with the same shape (change the title text):

`app/dashboard/rooms/page.tsx`:

```typescript
export default function RoomsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Rooms</h1>
      <p className="mt-2 text-gray-500">Rooms &amp; availability — coming soon.</p>
    </div>
  );
}
```

`app/dashboard/reservations/page.tsx`:

```typescript
export default function ReservationsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Reservations</h1>
      <p className="mt-2 text-gray-500">Reservations — coming soon.</p>
    </div>
  );
}
```

`app/dashboard/guests/page.tsx`:

```typescript
export default function GuestsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Guests</h1>
      <p className="mt-2 text-gray-500">Guests — coming soon.</p>
    </div>
  );
}
```

`app/dashboard/billing/page.tsx`:

```typescript
export default function BillingPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Billing</h1>
      <p className="mt-2 text-gray-500">Billing &amp; invoices — coming soon.</p>
    </div>
  );
}
```

- [ ] **Step 4: Manually verify the shell**

```bash
npm run dev
```

Log in, confirm `/dashboard` renders with sidebar, every nav link loads its page, "Sign out" returns to `/login`. Stop server.

- [ ] **Step 5: Commit**

```bash
git add app/dashboard
git commit -m "feat: add dashboard shell and module stub pages"
```

---

### Task 10: Stub API routes

**Files:**
- Create: `app/api/rooms/route.ts`
- Create: `app/api/reservations/route.ts`
- Create: `app/api/guests/route.ts`
- Create: `app/api/invoices/route.ts`

**Interfaces:**
- Produces: four API endpoints that exist and respond `501 Not Implemented`, marking the backend surface for later cycles.

- [ ] **Step 1: Write the four stub routes**

Each file has identical content (the resource name is only in the message):

`app/api/rooms/route.ts`:

```typescript
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Rooms API not implemented" }, { status: 501 });
}
```

`app/api/reservations/route.ts`:

```typescript
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Reservations API not implemented" }, { status: 501 });
}
```

`app/api/guests/route.ts`:

```typescript
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Guests API not implemented" }, { status: 501 });
}
```

`app/api/invoices/route.ts`:

```typescript
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ error: "Invoices API not implemented" }, { status: 501 });
}
```

- [ ] **Step 2: Verify a stub responds**

```bash
npm run dev
```

Run: `curl -i http://localhost:3000/api/rooms`
Expected: `HTTP/1.1 501` and JSON `{"error":"Rooms API not implemented"}`. Stop server.

- [ ] **Step 3: Commit**

```bash
git add app/api/rooms app/api/reservations app/api/guests app/api/invoices
git commit -m "feat: add stub API routes returning 501"
```

---

### Task 11: README + final verification

**Files:**
- Create: `README.md`

**Interfaces:**
- Produces: setup docs and a clean full-run verification of all success criteria.

- [ ] **Step 1: Write README**

Create `README.md`:

```markdown
# Hotel Management System

Staff-facing hotel management dashboard. Next.js 14 fullstack, PostgreSQL + Prisma, Auth.js, shadcn/ui.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env`, set `DATABASE_URL` and `AUTH_SECRET` (`npx auth secret`).
3. `createdb hms` (or create the database your URL points at).
4. `npx prisma migrate dev`
5. `npm run db:seed`
6. `npm run dev`

## Login

- Admin: `admin@hms.test` / `password123`
- Receptionist: `recep@hms.test` / `password123`

## Status

Scaffold cycle. Dashboard pages and API routes are stubs; schema, seed, and auth are functional. Module features (rooms, reservations, guests, billing) implemented in later cycles.
```

- [ ] **Step 2: Full clean verification**

Run in order, all must pass:

```bash
npx tsc --noEmit          # no type errors
npm run build             # production build succeeds
```

Then with dev server running, confirm: login works, `/dashboard` and all four module pages render, `/api/rooms` returns 501.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README with setup instructions"
```

---

## Self-Review

**Spec coverage:**
- Stack (Next 14, TS, Route Handlers, Postgres/Prisma, shadcn, Auth.js) → Tasks 1, 2, 3, 6, 8 ✓
- Data model (6 models, 3 enums) → Task 3 ✓
- Availability rule → deferred (no logic this cycle; documented as later) ✓
- Folder structure → Tasks 1, 3, 4, 5, 6, 7, 8, 9, 10 cover every path ✓
- Auth (credentials, bcrypt, seeded ADMIN+RECEPTIONIST, middleware gate) → Tasks 5, 6, 7 ✓
- Stub behavior (pages placeholder, routes 501, schema/seed/auth real) → Tasks 9, 10 + 3, 5, 6 ✓
- Success criteria (install, migrate, seed, login→dashboard, routes navigable, tsc passes) → Task 11 ✓

**Placeholder scan:** Stub pages/routes are intentional deliverables per spec, not plan placeholders. No TBD/TODO in plan steps. ✓

**Type consistency:** `db` singleton named consistently across Tasks 4–7. Auth exports (`handlers`/`auth`/`signIn`/`signOut`) consistent Tasks 6–9. Staff fields (`email`/`passwordHash`/`role`) consistent schema↔seed↔auth. Seed credentials match README and Task 7 verification. ✓
