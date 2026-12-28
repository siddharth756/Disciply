import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-[var(--accent)] text-[var(--accent-ink)] border border-transparent shadow-[var(--shadow-xs)] hover:brightness-110 active:scale-[0.99]',
  secondary:
    'bg-[var(--surface)] text-[var(--ink)] border border-[var(--border)] shadow-[var(--shadow-xs)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] active:scale-[0.99]',
  ghost:
    'bg-transparent text-[var(--ink-muted)] border border-transparent hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]',
  danger:
    'bg-[var(--missed)] text-[var(--missed-ink)] border border-transparent shadow-[var(--shadow-xs)] hover:brightness-110 active:scale-[0.99]',
};

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
