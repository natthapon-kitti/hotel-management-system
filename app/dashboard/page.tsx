import { db } from "@/lib/db";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

export default async function DashboardPage() {
  const [rooms, occupied, checkedIn, guests, unpaid] = await Promise.all([
    db.room.count(),
    db.room.count({ where: { status: "OCCUPIED" } }),
    db.reservation.count({ where: { status: "CHECKED_IN" } }),
    db.guest.count(),
    db.invoice.count({ where: { paid: false } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Overview</h1>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Rooms" value={rooms} />
        <Stat label="Occupied" value={occupied} />
        <Stat label="Current guests" value={checkedIn} />
        <Stat label="Guests" value={guests} />
        <Stat label="Unpaid invoices" value={unpaid} />
      </div>
    </div>
  );
}
