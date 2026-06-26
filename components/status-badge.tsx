import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  CLEAN: "border-status-clean/30 bg-status-clean/10 text-status-clean",
  OCCUPIED: "border-status-occupied/30 bg-status-occupied/10 text-status-occupied",
  MAINTENANCE: "border-status-maintenance/30 bg-status-maintenance/10 text-status-maintenance",
  BOOKED: "border-brass/40 bg-brass/10 text-brass",
  CHECKED_IN: "border-status-occupied/30 bg-status-occupied/10 text-status-occupied",
  CHECKED_OUT: "border-ink/15 bg-ink/5 text-ink-soft",
  CANCELLED: "border-line bg-transparent text-ink-soft",
};

function prettify(status: string) {
  const s = status.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[status] ?? "border-line text-ink-soft",
        status === "CANCELLED" && "line-through",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {prettify(status)}
    </span>
  );
}
