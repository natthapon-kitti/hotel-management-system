import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { panel } from "@/lib/ui";
import { PageHeader } from "@/components/page-header";

const accent: Record<string, string> = {
  CLEAN: "border-l-status-clean",
  OCCUPIED: "border-l-status-occupied",
  MAINTENANCE: "border-l-status-maintenance",
};

const dot: Record<string, string> = {
  CLEAN: "bg-status-clean",
  OCCUPIED: "bg-status-occupied",
  MAINTENANCE: "bg-status-maintenance",
};

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-5 py-4">
      <div className="font-display text-3xl tabular-nums text-ink">{value}</div>
      <div className="mt-0.5 text-xs text-ink-soft">{label}</div>
    </div>
  );
}

export default async function DashboardPage() {
  const [rooms, occupied, available, checkedIn, unpaid] = await Promise.all([
    db.room.findMany({ include: { roomType: true }, orderBy: { number: "asc" } }),
    db.room.count({ where: { status: "OCCUPIED" } }),
    db.room.count({ where: { status: "CLEAN" } }),
    db.reservation.count({ where: { status: "CHECKED_IN" } }),
    db.invoice.count({ where: { paid: false } }),
  ]);

  return (
    <div>
      <PageHeader eyebrow="Front desk" title="Today at the desk" />

      <div className={cn(panel, "flex flex-wrap divide-x divide-line")}>
        <Stat label="Rooms" value={rooms.length} />
        <Stat label="Available" value={available} />
        <Stat label="Occupied" value={occupied} />
        <Stat label="In-house guests" value={checkedIn} />
        <Stat label="Unpaid invoices" value={unpaid} />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-xl text-ink">Room rack</h2>
        <div className="flex gap-4 text-xs text-ink-soft">
          {(["CLEAN", "OCCUPIED", "MAINTENANCE"] as const).map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", dot[s])} />
              {s.charAt(0) + s.slice(1).toLowerCase()}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {rooms.map((r) => (
          <div
            key={r.id}
            className={cn(
              "rounded-lg border border-l-4 border-line bg-surface p-4 shadow-sm",
              accent[r.status],
            )}
          >
            <div className="font-mono text-2xl tabular-nums text-ink">{r.number}</div>
            <div className="mt-1 text-xs text-ink-soft">{r.roomType.name}</div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-soft">
              <span className={cn("size-1.5 rounded-full", dot[r.status])} />
              {r.status.toLowerCase()}
            </div>
          </div>
        ))}
        {rooms.length === 0 && (
          <p className="text-sm text-ink-soft">No rooms yet. Add them under Rooms.</p>
        )}
      </div>
    </div>
  );
}
