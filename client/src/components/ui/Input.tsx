import { useId, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-[44px] w-full rounded-lg border bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--ink)] shadow-[var(--shadow-xs)] transition-colors placeholder:text-[var(--ink-muted)]/70 focus:border-[var(--accent)] ${
          error ? 'border-[var(--missed)]' : 'border-[var(--border)] hover:border-[var(--border-strong)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--missed)]">
          {error}
        </p>
      )}
    </div>
  );
}
