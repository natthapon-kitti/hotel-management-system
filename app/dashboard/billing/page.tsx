import { db } from "@/lib/db";
import { btn, btnGhost, th, td } from "@/lib/ui";
import { generateInvoice, setPaid } from "./actions";

export default async function BillingPage() {
  const [invoices, billable] = await Promise.all([
    db.invoice.findMany({
      include: { reservation: { include: { guest: true, room: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.reservation.findMany({
      where: { status: "CHECKED_OUT", invoice: null },
      include: { guest: true, room: true },
      orderBy: { checkOut: "desc" },
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Billing</h1>

      <h2 className="mt-6 text-sm font-medium text-gray-500">Ready to invoice</h2>
      {billable.length === 0 ? (
        <p className="mt-2 text-sm text-gray-500">No checked-out stays awaiting an invoice.</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {billable.map((r) => (
            <li key={r.id} className="flex items-center gap-3 text-sm">
              <span>
                {r.guest.name} · Room {r.room.number}
              </span>
              <form action={generateInvoice}>
                <input type="hidden" name="reservationId" value={r.id} />
                <button className={btn}>Generate invoice</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <table className="mt-8 w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Guest</th>
            <th className={th}>Room</th>
            <th className={th}>Amount</th>
            <th className={th}>Paid</th>
            <th className={th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((i) => (
            <tr key={i.id}>
              <td className={td}>{i.reservation.guest.name}</td>
              <td className={td}>{i.reservation.room.number}</td>
              <td className={td}>${Number(i.amount)}</td>
              <td className={td}>{i.paid ? "Paid" : "Unpaid"}</td>
              <td className={td}>
                <form action={setPaid}>
                  <input type="hidden" name="id" value={i.id} />
                  <button className={btnGhost}>{i.paid ? "Mark unpaid" : "Mark paid"}</button>
                </form>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && (
            <tr>
              <td className={td} colSpan={5}>
                No invoices yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
