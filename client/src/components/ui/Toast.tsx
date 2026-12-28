import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastProps {
  message: string;
  tone?: 'info' | 'error' | 'success';
  onDismiss?: () => void;
}

export function Toast({ message, tone = 'info', onDismiss }: ToastProps) {
  const toneStyles =
    tone === 'error'
      ? 'border-[var(--missed-border)] bg-[var(--missed-soft)] text-[var(--ink)]'
      : tone === 'success'
        ? 'border-[var(--done-border)] bg-[var(--done-soft)] text-[var(--ink)]'
        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`animate-fade-up flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-[var(--shadow-xs)] ${toneStyles}`}
    >
      <div className="flex items-center gap-2.5">
        {tone === 'error' ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-[var(--missed)]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--done)]" aria-hidden="true" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-black/5 hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
