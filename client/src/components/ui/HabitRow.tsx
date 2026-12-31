import { Check, Circle, Flame, MessageSquare, X } from 'lucide-react';
import type { HabitType, LogStatus } from '@proof/shared';
import { formatDisplayDate } from '../../lib/formatDate.js';
import { MarkToggle } from './MarkToggle.js';

export interface StripDay {
  date: string;
  status: LogStatus | null;
  isCurrent?: boolean;
}

export interface HabitRowProps {
  habitId: string;
  name: string;
  serialNumber?: number;
  description?: string;
  itemType?: HabitType;
  status: LogStatus | null;
  note?: string;
  streak: number;
  stripDays: StripDay[];
  disabled?: boolean;
  onSelectStatus: (next: LogStatus | null) => void;
  onOpenNote?: () => void;
  onOpenDetail?: () => void;
}

const SHORT_WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

function getShortWeekday(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  const day = new Date(Date.UTC(parts[0] ?? 0, (parts[1] ?? 1) - 1, parts[2] ?? 1)).getUTCDay();
  return SHORT_WEEKDAYS[day] ?? '';
}

export function HabitRow({
  name,
  serialNumber,
  description,
  itemType = 'habit',
  status,
  note,
  streak,
  stripDays,
  disabled = false,
  onSelectStatus,
  onOpenNote,
  onOpenDetail,
}: HabitRowProps) {
  const rowBorder =
    status === 'done'
      ? 'border-[var(--done-border)]'
      : status === 'missed'
        ? 'border-[var(--missed-border)]'
        : 'border-[var(--border)] hover:border-[var(--border-strong)]';

  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border bg-[var(--surface)] p-4 shadow-[var(--shadow-xs)] transition-colors ${rowBorder}`}
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          {onOpenDetail ? (
            <button
              type="button"
              onClick={onOpenDetail}
              className="min-w-0 flex-1 break-words text-left text-base font-semibold capitalize text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
            >
              {serialNumber !== undefined ? `${serialNumber}. ` : ''}
              {name}
            </button>
          ) : (
            <h3 className="min-w-0 flex-1 break-words text-base font-semibold capitalize text-[var(--ink)]">
              {serialNumber !== undefined ? `${serialNumber}. ` : ''}
              {name}
            </h3>
          )}

          <span
            className={`tabular-nums inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
              streak > 0
                ? 'bg-[var(--done-soft)] text-[var(--done)]'
                : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
            }`}
          >
            {streak > 0 && <Flame className="h-3 w-3" aria-hidden="true" />}
            <span>{streak}d streak</span>
          </span>
        </div>

        {description && (
          <p className="mt-1 break-words text-xs text-[var(--ink-muted)]">{description}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-end gap-1" aria-label="This week Monday to Sunday">
            {stripDays.map((d) => {
              const isSelected = Boolean(d.isCurrent);
              return (
                <div key={d.date} className="flex flex-col items-center gap-0.5">
                  <span
                    className={`text-[9px] leading-none ${
                      isSelected ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                    aria-hidden="true"
                  >
                    {getShortWeekday(d.date)}
                  </span>
                  <span
                    title={`${formatDisplayDate(d.date)}: ${d.status ?? 'unmarked'}`}
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-[4px] transition-colors ${
                      d.status === 'done'
                        ? 'bg-[var(--done)] text-[var(--done-ink)]'
                        : d.status === 'missed'
                          ? 'bg-[var(--missed)] text-[var(--missed-ink)]'
                          : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]'
                    } ${isSelected ? 'ring-1 ring-[var(--border-strong)]' : ''}`}
                  >
                    {d.status === 'done' ? (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    ) : d.status === 'missed' ? (
                      <X className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Circle className="h-1.5 w-1.5 opacity-40" aria-hidden="true" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          {onOpenNote && (
            <button
              type="button"
              disabled={disabled}
              onClick={onOpenNote}
              aria-label={note ? `Edit note for ${name}` : `Add note for ${name}`}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-transparent px-2 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] disabled:opacity-50"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-words whitespace-normal text-left">{note || 'Add note'}</span>
            </button>
          )}
        </div>
        <div className="shrink-0">
          <MarkToggle
            habitName={name}
            itemType={itemType}
            status={status}
            disabled={disabled}
            onSelect={onSelectStatus}
          />
        </div>
      </div>
    </article>
  );
}
