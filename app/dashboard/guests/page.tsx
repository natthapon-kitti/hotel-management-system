import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { input, btn, panel, label, th, td } from "@/lib/ui";
import { PageHeader } from "@/components/page-header";
import { createGuest } from "./actions";

export default async function GuestsPage() {
  const guests = await db.guest.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <PageHeader eyebrow="Directory" title="Guests" />

      <form action={createGuest} className={cn(panel, "mb-8 flex flex-wrap items-end gap-4 p-5")}>
        <div className="w-56">
          <div className={label}>Name</div>
          <input name="name" required className={input} placeholder="Full name" />
        </div>
        <div className="w-56">
          <div className={label}>Email</div>
          <input name="email" type="email" className={input} placeholder="optional" />
        </div>
        <div className="w-44">
          <div className={label}>Phone</div>
          <input name="phone" className={input} placeholder="optional" />
        </div>
        <button type="submit" className={btn}>
          Add guest
        </button>
      </form>

      <div className={cn(panel, "overflow-hidden")}>
        <table className="w-full border-collapse">
          <thead className="bg-paper/60">
            <tr>
              <th className={th}>Name</th>
              <th className={th}>Email</th>
              <th className={th}>Phone</th>
            </tr>
          </thead>
          <tbody>
            {guests.map((g) => (
              <tr key={g.id}>
                <td className={cn(td, "font-medium")}>{g.name}</td>
                <td className={cn(td, "text-ink-soft")}>{g.email ?? "—"}</td>
                <td className={cn(td, "font-mono tabular-nums text-ink-soft")}>{g.phone ?? "—"}</td>
              </tr>
            ))}
            {guests.length === 0 && (
              <tr>
                <td className={cn(td, "text-ink-soft")} colSpan={3}>
                  No guests yet. Add your first above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
