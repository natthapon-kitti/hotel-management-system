import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { input, btn, btnGhost, panel, label, th, td } from "@/lib/ui";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { createReservation, checkIn, checkOut, cancelReservation } from "./actions";

const fmt = (d: Date) => d.toISOString().slice(0, 10);

export default async function ReservationsPage() {
  const [reservations, guests, rooms] = await Promise.all([
    db.reservation.findMany({
      include: { guest: true, room: true },
      orderBy: { checkIn: "desc" },
    }),
    db.guest.findMany({ orderBy: { name: "asc" } }),
    db.room.findMany({ orderBy: { number: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader eyebrow="Front desk" title="Reservations" />

      <form
        action={createReservation}
        className={cn(panel, "mb-8 flex flex-wrap items-end gap-4 p-5")}
      >
        <div className="w-48">
          <div className={label}>Guest</div>
          <select name="guestId" required className={input} defaultValue="">
            <option value="" disabled>
              Select guest
            </option>
            {guests.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-32">
          <div className={label}>Room</div>
          <select name="roomId" required className={input} defaultValue="">
            <option value="" disabled>
              Room
            </option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.number}
              </option>
            ))}
          </select>
        </div>
        <div className="w-40">
          <div className={label}>Check-in</div>
          <input name="checkIn" type="date" required className={input} />
        </div>
        <div className="w-40">
          <div className={label}>Check-out</div>
          <input name="checkOut" type="date" required className={input} />
        </div>
        <button type="submit" className={btn}>
          Reserve
        </button>
      </form>

      <div className={cn(panel, "overflow-hidden")}>
        <table className="w-full border-collapse">
          <thead className="bg-paper/60">
            <tr>
              <th className={th}>Guest</th>
              <th className={th}>Room</th>
              <th className={th}>Stay</th>
              <th className={th}>Status</th>
              <th className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id}>
                <td className={cn(td, "font-medium")}>{r.guest.name}</td>
                <td className={cn(td, "font-mono tabular-nums")}>{r.room.number}</td>
                <td className={cn(td, "font-mono text-xs tabular-nums text-ink-soft")}>
                  {fmt(r.checkIn)} → {fmt(r.checkOut)}
                </td>
                <td className={td}>
                  <StatusBadge status={r.status} />
                </td>
                <td className={td}>
                  <div className="flex gap-2">
                    {r.status === "BOOKED" && (
                      <>
                        <form action={checkIn}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className={btnGhost}>Check in</button>
                        </form>
                        <form action={cancelReservation}>
                          <input type="hidden" name="id" value={r.id} />
                          <button className={btnGhost}>Cancel</button>
                        </form>
                      </>
                    )}
                    {r.status === "CHECKED_IN" && (
                      <form action={checkOut}>
                        <input type="hidden" name="id" value={r.id} />
                        <button className={btnGhost}>Check out</button>
                      </form>
                    )}
                    {(r.status === "CHECKED_OUT" || r.status === "CANCELLED") && (
                      <span className="text-xs text-ink-soft">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {reservations.length === 0 && (
              <tr>
                <td className={cn(td, "text-ink-soft")} colSpan={5}>
                  No reservations yet. Book the first one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
