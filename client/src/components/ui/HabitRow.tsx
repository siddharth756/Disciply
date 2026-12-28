import { Check, Circle, MessageSquare, X } from 'lucide-react';
import type { LogStatus } from '@proof/shared';
import { MarkToggle } from './MarkToggle.js';

export interface StripDay {
  date: string;
  status: LogStatus | null;
}

export interface HabitRowProps {
  habitId: string;
  name: string;
  status: LogStatus | null;
  note?: string;
  streak: number;
  stripDays: StripDay[];
  disabled?: boolean;
  onSelectStatus: (next: LogStatus | null) => void;
  onOpenNote?: () => void;
  onOpenDetail?: () => void;
}

export function HabitRow({
  name,
  status,
  note,
  streak,
  stripDays,
  disabled = false,
  onSelectStatus,
  onOpenNote,
  onOpenDetail,
}: HabitRowProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {onOpenDetail ? (
            <button
              type="button"
              onClick={onOpenDetail}
              className="truncate text-left text-base font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
            >
              {name}
            </button>
          ) : (
            <h3 className="truncate text-base font-semibold text-[var(--ink)]">{name}</h3>
          )}
          <span className="tabular-nums shrink-0 rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-muted)]">
            {streak}d streak
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <div className="flex items-center gap-1" aria-label="Last 7 days">
            {stripDays.map((d) => (
              <span
                key={d.date}
                title={`${d.date}: ${d.status ?? 'unmarked'}`}
                className={`inline-flex h-5 w-5 items-center justify-center rounded ${
                  d.status === 'done'
                    ? 'bg-[var(--done)] text-[var(--done-ink)]'
                    : d.status === 'missed'
                      ? 'bg-[var(--missed)] text-[var(--missed-ink)]'
                      : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                }`}
              >
                {d.status === 'done' ? (
                  <Check className="h-3 w-3" aria-hidden="true" />
                ) : d.status === 'missed' ? (
                  <X className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Circle className="h-2 w-2 opacity-40" aria-hidden="true" />
                )}
              </span>
            ))}
          </div>

          {onOpenNote && (
            <button
              type="button"
              disabled={disabled}
              onClick={onOpenNote}
              aria-label={note ? `Edit note for ${name}` : `Add note for ${name}`}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 text-xs text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] disabled:opacity-50"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="max-w-[140px] truncate">{note || 'Note'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="shrink-0">
        <MarkToggle
          habitName={name}
          status={status}
          disabled={disabled}
          onSelect={onSelectStatus}
        />
      </div>
    </article>
  );
}
