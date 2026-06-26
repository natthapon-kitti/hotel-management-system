import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { btn, btnGhost, panel, th, td } from "@/lib/ui";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader eyebrow="Accounts" title="Billing" />

      {billable.length > 0 && (
        <div className={cn(panel, "mb-8 p-5")}>
          <div className="text-[11px] font-medium uppercase tracking-wider text-brass">
            Ready to invoice
          </div>
          <ul className="mt-3 flex flex-col divide-y divide-line">
            {billable.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <span className="font-medium">{r.guest.name}</span>
                  <span className="ml-2 font-mono tabular-nums text-ink-soft">
                    Room {r.room.number}
                  </span>
                </span>
                <form action={generateInvoice}>
                  <input type="hidden" name="reservationId" value={r.id} />
                  <button className={btn}>Generate invoice</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={cn(panel, "overflow-hidden")}>
        <table className="w-full border-collapse">
          <thead className="bg-paper/60">
            <tr>
              <th className={th}>Guest</th>
              <th className={th}>Room</th>
              <th className={cn(th, "text-right")}>Amount</th>
              <th className={th}>Status</th>
              <th className={cn(th, "text-right")}>Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td className={cn(td, "font-medium")}>{i.reservation.guest.name}</td>
                <td className={cn(td, "font-mono tabular-nums")}>{i.reservation.room.number}</td>
                <td className={cn(td, "text-right font-mono tabular-nums")}>
                  ${Number(i.amount).toFixed(2)}
                </td>
                <td className={td}>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      i.paid
                        ? "border-status-clean/30 bg-status-clean/10 text-status-clean"
                        : "border-status-maintenance/30 bg-status-maintenance/10 text-status-maintenance",
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {i.paid ? "Paid" : "Unpaid"}
                  </span>
                </td>
                <td className={cn(td, "text-right")}>
                  <form action={setPaid} className="inline-block">
                    <input type="hidden" name="id" value={i.id} />
                    <button className={btnGhost}>{i.paid ? "Mark unpaid" : "Mark paid"}</button>
                  </form>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td className={cn(td, "text-ink-soft")} colSpan={5}>
                  No invoices yet. Generate one from a checked-out stay.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
