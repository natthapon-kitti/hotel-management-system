# HMS Modules Implementation Plan

> Follow-on to the scaffold plan. Builds working CRUD for the four modules on the existing Next.js 14 + Prisma 7 + Auth.js scaffold.

**Goal:** Make rooms, guests, reservations, and billing functional from the staff dashboard.

**Architecture:** Server Components read directly via `db`. Mutations are Server Actions colocated per module (`actions.ts`), each `revalidatePath`s its page. Native form elements styled with Tailwind (no Radix/client deps). zod validates action input. Availability is a pure helper with a unit test.

**Tech Stack:** Next.js 14 App Router, Prisma 7, zod.

## Global Constraints

- Reuse `db` from `@/lib/db`. All pages already gated by middleware.
- Decimal fields (`basePrice`, `amount`) returned by Prisma are `Decimal`; convert with `Number()` for display/math.
- Each Server Action: `"use server"`, validate with zod, mutate, `revalidatePath`.

---

### Task 1: Availability helper (tested)

**Files:** Create `lib/availability.ts`, `lib/availability.test.ts`.

`isRoomAvailable(roomId, checkIn, checkOut, excludeId?)` — true if no non-CANCELLED reservation on that room overlaps `[checkIn, checkOut)`. Overlap: `existing.checkIn < checkOut && existing.checkOut > checkIn`.
`availableRooms(checkIn, checkOut)` — rooms with no overlapping reservation, includes roomType.

Pure overlap predicate extracted as `overlaps(aStart, aEnd, bStart, bEnd)` for the unit test (no DB). Test asserts: touching ranges don't overlap, contained/partial do. Run with `tsx lib/availability.test.ts`.

### Task 2: Rooms module

**Files:** `app/dashboard/rooms/actions.ts`, rewrite `app/dashboard/rooms/page.tsx`.

- Page: table of rooms (number, type, status) + create form (number text, type native select from RoomType) + per-row status select.
- Actions: `createRoom(fd)` (zod: number non-empty, roomTypeId exists), `setRoomStatus(fd)` (roomId, status enum).

### Task 3: Guests module

**Files:** `app/dashboard/guests/actions.ts`, rewrite `app/dashboard/guests/page.tsx`.

- Page: table (name, email, phone) + create form.
- Action: `createGuest(fd)` (zod: name required, email optional email, phone optional).

### Task 4: Reservations module

**Files:** `app/dashboard/reservations/actions.ts`, rewrite `app/dashboard/reservations/page.tsx`.

- Page: table (guest, room, dates, status) + per-row actions (check-in / check-out / cancel by status) + create form (guest select, room select, checkIn/checkOut `<input type=date>`).
- Actions:
  - `createReservation(fd)` — zod dates, checkOut > checkIn; assert `isRoomAvailable` else throw; create BOOKED.
  - `checkIn(fd)` — set reservation CHECKED_IN, room OCCUPIED.
  - `checkOut(fd)` — set reservation CHECKED_OUT, room CLEAN.
  - `cancelReservation(fd)` — set CANCELLED.

### Task 5: Billing module

**Files:** `app/dashboard/billing/actions.ts`, rewrite `app/dashboard/billing/page.tsx`.

- Page: table of invoices (reservation guest+room, amount, paid) + "Generate invoice" section listing CHECKED_OUT reservations without an invoice.
- Actions:
  - `generateInvoice(fd)` — nights = ceil((checkOut-checkIn)/day); amount = nights * roomType.basePrice; create Invoice with lines `[{label, amount}]`.
  - `setPaid(fd)` — toggle `paid`.

### Task 6: Overview counts

**Files:** rewrite `app/dashboard/page.tsx`.

Show counts: rooms by status, reservations today (CHECKED_IN), guests, unpaid invoices. Simple `db.count`/`groupBy` queries.

## Verify

`npx tsc --noEmit`, `npm run build`, `tsx lib/availability.test.ts`, plus runtime: create guest → create room → reserve (availability blocks double-book) → check-in/out → generate invoice → mark paid.
