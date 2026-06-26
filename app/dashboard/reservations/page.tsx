import { db } from "@/lib/db";
import { input, btn, btnGhost, th, td } from "@/lib/ui";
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
      <h1 className="text-2xl font-semibold">Reservations</h1>

      <form action={createReservation} className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-xs text-gray-500">
          Guest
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
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Room
          <select name="roomId" required className={input} defaultValue="">
            <option value="" disabled>
              Select room
            </option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.number}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Check-in
          <input name="checkIn" type="date" required className={input} />
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Check-out
          <input name="checkOut" type="date" required className={input} />
        </label>
        <button type="submit" className={btn}>
          Reserve
        </button>
      </form>

      <table className="mt-6 w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Guest</th>
            <th className={th}>Room</th>
            <th className={th}>Dates</th>
            <th className={th}>Status</th>
            <th className={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((r) => (
            <tr key={r.id}>
              <td className={td}>{r.guest.name}</td>
              <td className={td}>{r.room.number}</td>
              <td className={td}>
                {fmt(r.checkIn)} → {fmt(r.checkOut)}
              </td>
              <td className={td}>{r.status}</td>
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
                </div>
              </td>
            </tr>
          ))}
          {reservations.length === 0 && (
            <tr>
              <td className={td} colSpan={5}>
                No reservations yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
