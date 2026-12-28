import { Check, Circle, X } from 'lucide-react';
import type { LogStatus } from '@proof/shared';

export interface MarkToggleProps {
  habitName: string;
  status: LogStatus | null;
  disabled?: boolean;
  onSelect: (next: LogStatus | null) => void;
}

export function MarkToggle({ habitName, status, disabled = false, onSelect }: MarkToggleProps) {
  const isDone = status === 'done';
  const isMissed = status === 'missed';

  return (
    <div className="flex items-center gap-2" role="group" aria-label={`Mark ${habitName}`}>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={isDone}
        aria-label={`Mark ${habitName} done`}
        onClick={() => onSelect(isDone ? null : 'done')}
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          isDone
            ? 'animate-square-fill border-[var(--done)] bg-[var(--done)] text-[var(--done-ink)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--done-soft)]'
        }`}
      >
        {isDone ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Circle className="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
        )}
        <span>Done</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        aria-pressed={isMissed}
        aria-label={`Mark ${habitName} missed`}
        onClick={() => onSelect(isMissed ? null : 'missed')}
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          isMissed
            ? 'border-[var(--missed)] bg-[var(--missed)] text-[var(--missed-ink)]'
            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--missed-soft)]'
        }`}
      >
        <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Missed</span>
      </button>
    </div>
  );
}
