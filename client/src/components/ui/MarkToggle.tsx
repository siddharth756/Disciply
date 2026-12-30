import { Check, Circle, X } from 'lucide-react';
import type { HabitType, LogStatus } from '@proof/shared';

export interface MarkToggleProps {
  habitName: string;
  itemType?: HabitType;
  status: LogStatus | null;
  disabled?: boolean;
  onSelect: (next: LogStatus | null) => void;
}

export function MarkToggle({
  habitName,
  itemType = 'habit',
  status,
  disabled = false,
  onSelect,
}: MarkToggleProps) {
  const positiveValue: LogStatus = itemType === 'rule' ? 'followed' : 'done';
  const negativeValue: LogStatus = itemType === 'rule' ? 'break' : 'missed';
  const positiveLabel = itemType === 'rule' ? 'Followed' : 'Done';
  const negativeLabel = itemType === 'rule' ? 'Break' : 'Missed';

  const isDone = status === positiveValue;
  const isMissed = status === negativeValue;

  return (
    <div className="flex items-center gap-2" role="group" aria-label={`Mark ${habitName}`}>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={isDone}
        aria-label={`Mark ${habitName} ${positiveLabel.toLowerCase()}`}
        onClick={() => onSelect(isDone ? null : positiveValue)}
        className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial ${
          isDone
            ? 'animate-square-fill border-[var(--done)] bg-[var(--done)] text-[var(--done-ink)] shadow-[var(--shadow-xs)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--done-border)] hover:bg-[var(--done-soft)]'
        }`}
      >
        {isDone ? (
          <Check className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
        ) : (
          <Circle className="h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
        )}
        <span>{positiveLabel}</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-pressed={isMissed}
        aria-label={`Mark ${habitName} ${negativeLabel.toLowerCase()}`}
        onClick={() => onSelect(isMissed ? null : negativeValue)}
        className={`inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial ${
          isMissed
            ? 'border-[var(--missed)] bg-[var(--missed)] text-[var(--missed-ink)] shadow-[var(--shadow-xs)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--missed-border)] hover:bg-[var(--missed-soft)] hover:text-[var(--ink)]'
        }`}
      >
        <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{negativeLabel}</span>
      </button>
    </div>
  );
}
