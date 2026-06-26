import { db } from "@/lib/db";
import { input, btn, btnGhost, th, td } from "@/lib/ui";
import { createRoom, setRoomStatus } from "./actions";

const STATUSES = ["CLEAN", "OCCUPIED", "MAINTENANCE"] as const;

export default async function RoomsPage() {
  const [rooms, types] = await Promise.all([
    db.room.findMany({ include: { roomType: true }, orderBy: { number: "asc" } }),
    db.roomType.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Rooms</h1>

      <form action={createRoom} className="mt-4 flex items-end gap-2">
        <label className="flex flex-col text-xs text-gray-500">
          Number
          <input name="number" required className={input} placeholder="e.g. 301" />
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Type
          <select name="roomTypeId" required className={input} defaultValue="">
            <option value="" disabled>
              Select type
            </option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (${Number(t.basePrice)})
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={btn}>
          Add room
        </button>
      </form>

      <table className="mt-6 w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Number</th>
            <th className={th}>Type</th>
            <th className={th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id}>
              <td className={td}>{r.number}</td>
              <td className={td}>{r.roomType.name}</td>
              <td className={td}>
                <form action={setRoomStatus} className="flex items-center gap-2">
                  <input type="hidden" name="roomId" value={r.id} />
                  <select name="status" defaultValue={r.status} className={input}>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button type="submit" className={btnGhost}>
                    Update
                  </button>
                </form>
              </td>
            </tr>
          ))}
          {rooms.length === 0 && (
            <tr>
              <td className={td} colSpan={3}>
                No rooms yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
