import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-10 text-center shadow-[var(--shadow-xs)]">
      <div className="mx-auto mb-3 grid h-10 w-10 grid-cols-2 gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-2">
        <span className="rounded-[2px] bg-[var(--done)]" />
        <span className="rounded-[2px] bg-[var(--done)]/50" />
        <span className="rounded-[2px] bg-[var(--accent)]" />
        <span className="rounded-[2px] bg-[var(--done)]" />
      </div>
      <h2 className="font-display text-lg font-bold text-[var(--ink)]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-[var(--ink-muted)]">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
