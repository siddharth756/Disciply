import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastProps {
  message: string;
  tone?: 'info' | 'error' | 'success';
  onDismiss?: () => void;
}

export function Toast({ message, tone = 'info', onDismiss }: ToastProps) {
  const toneStyles =
    tone === 'error'
      ? 'border-[var(--missed)] bg-[var(--missed-soft)] text-[var(--ink)]'
      : tone === 'success'
        ? 'border-[var(--done)] bg-[var(--done-soft)] text-[var(--ink)]'
        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]';

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${toneStyles}`}
    >
      <div className="flex items-center gap-2">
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
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md hover:bg-black/5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
