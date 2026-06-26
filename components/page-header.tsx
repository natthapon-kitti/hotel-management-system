export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5">
      <div>
        <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-brass">
          {eyebrow}
        </div>
        <h1 className="mt-1 font-display text-3xl text-ink">{title}</h1>
      </div>
      {children}
    </header>
  );
}
