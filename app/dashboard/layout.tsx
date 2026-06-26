import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

const nav = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/rooms", label: "Rooms" },
  { href: "/dashboard/reservations", label: "Reservations" },
  { href: "/dashboard/guests", label: "Guests" },
  { href: "/dashboard/billing", label: "Billing" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-col gap-2 border-r p-4">
        <div className="mb-4 font-semibold">HMS</div>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="rounded px-2 py-1 hover:bg-gray-100">
            {n.label}
          </Link>
        ))}
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
          className="mt-auto"
        >
          <div className="mb-2 text-sm text-gray-500">{session?.user?.email}</div>
          <button type="submit" className="text-sm underline">Sign out</button>
        </form>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
