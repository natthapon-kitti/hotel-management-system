import { BedDouble, CalendarCheck, LayoutDashboard, Receipt, Users } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { NavLink } from "@/components/nav-link";

const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/rooms", label: "Rooms", icon: BedDouble },
  { href: "/dashboard/reservations", label: "Reservations", icon: CalendarCheck },
  { href: "/dashboard/guests", label: "Guests", icon: Users },
  { href: "/dashboard/billing", label: "Billing", icon: Receipt },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col bg-ink px-4 py-6">
        <div className="px-3">
          <div className="font-display text-2xl leading-none text-paper">Aster</div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-brass-soft">
            Front desk
          </div>
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          {nav.map((n) => (
            <NavLink key={n.href} href={n.href}>
              <n.icon className="size-4" strokeWidth={1.75} />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-paper/10 pt-4">
          <div className="px-3 text-sm text-paper">{session?.user?.email}</div>
          {role && (
            <div className="px-3 text-[11px] uppercase tracking-wider text-brass-soft">
              {role.toLowerCase()}
            </div>
          )}
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="mt-2 px-3 text-xs text-paper/50 transition-colors hover:text-paper"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 px-10 py-9">{children}</main>
    </div>
  );
}
