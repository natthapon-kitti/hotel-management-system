import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { input, btn, btnGhost, panel, label, th, td } from "@/lib/ui";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { createRoom, setRoomStatus } from "./actions";

const STATUSES = ["CLEAN", "OCCUPIED", "MAINTENANCE"] as const;

export default async function RoomsPage() {
  const [rooms, types] = await Promise.all([
    db.room.findMany({ include: { roomType: true }, orderBy: { number: "asc" } }),
    db.roomType.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader eyebrow="Inventory" title="Rooms" />

      <form action={createRoom} className={cn(panel, "mb-8 flex flex-wrap items-end gap-4 p-5")}>
        <div className="w-28">
          <div className={label}>Number</div>
          <input name="number" required className={input} placeholder="301" />
        </div>
        <div className="w-56">
          <div className={label}>Type</div>
          <select name="roomTypeId" required className={input} defaultValue="">
            <option value="" disabled>
              Select type
            </option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — ${Number(t.basePrice)}/night
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btn}>
          Add room
        </button>
      </form>

      <div className={cn(panel, "overflow-hidden")}>
        <table className="w-full border-collapse">
          <thead className="bg-paper/60">
            <tr>
              <th className={th}>Room</th>
              <th className={th}>Type</th>
              <th className={th}>Status</th>
              <th className={th}>Change</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className={cn(td, "font-mono text-base tabular-nums")}>{r.number}</td>
                <td className={td}>{r.roomType.name}</td>
                <td className={td}>
                  <StatusBadge status={r.status} />
                </td>
                <td className={td}>
                  <form action={setRoomStatus} className="flex items-center gap-2">
                    <input type="hidden" name="roomId" value={r.id} />
                    <select name="status" defaultValue={r.status} className={cn(input, "w-40")}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0) + s.slice(1).toLowerCase()}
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
                <td className={cn(td, "text-ink-soft")} colSpan={4}>
                  No rooms yet. Add your first above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
