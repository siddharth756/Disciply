export interface StatTileProps {
  label: string;
  value: string | number;
  subtext?: string;
}

export function StatTile({ label, value, subtext }: StatTileProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">{label}</p>
      <p className="font-display tabular-nums mt-1.5 text-2xl font-bold text-[var(--ink)]">
        {value}
      </p>
      {subtext && <p className="mt-1 text-xs text-[var(--ink-muted)]">{subtext}</p>}
    </div>
  );
}
