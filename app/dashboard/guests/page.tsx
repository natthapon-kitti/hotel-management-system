import { db } from "@/lib/db";
import { input, btn, th, td } from "@/lib/ui";
import { createGuest } from "./actions";

export default async function GuestsPage() {
  const guests = await db.guest.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="text-2xl font-semibold">Guests</h1>

      <form action={createGuest} className="mt-4 flex items-end gap-2">
        <label className="flex flex-col text-xs text-gray-500">
          Name
          <input name="name" required className={input} placeholder="Full name" />
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Email
          <input name="email" type="email" className={input} placeholder="optional" />
        </label>
        <label className="flex flex-col text-xs text-gray-500">
          Phone
          <input name="phone" className={input} placeholder="optional" />
        </label>
        <button type="submit" className={btn}>
          Add guest
        </button>
      </form>

      <table className="mt-6 w-full border-collapse">
        <thead>
          <tr>
            <th className={th}>Name</th>
            <th className={th}>Email</th>
            <th className={th}>Phone</th>
          </tr>
        </thead>
        <tbody>
          {guests.map((g) => (
            <tr key={g.id}>
              <td className={td}>{g.name}</td>
              <td className={td}>{g.email ?? "—"}</td>
              <td className={td}>{g.phone ?? "—"}</td>
            </tr>
          ))}
          {guests.length === 0 && (
            <tr>
              <td className={td} colSpan={3}>
                No guests yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
