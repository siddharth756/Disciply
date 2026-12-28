export interface StatTileProps {
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'default' | 'done' | 'accent';
}

export function StatTile({ label, value, subtext, tone = 'default' }: StatTileProps) {
  const valueColor =
    tone === 'done'
      ? 'text-[var(--done)]'
      : tone === 'accent'
        ? 'text-[var(--accent)]'
        : 'text-[var(--ink)]';

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] transition-colors">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
        {label}
      </p>
      <p className={`font-display tabular-nums mt-1.5 text-2xl font-bold sm:text-3xl ${valueColor}`}>
        {value}
      </p>
      {subtext && <p className="mt-1 text-xs text-[var(--ink-muted)]">{subtext}</p>}
    </div>
  );
}
