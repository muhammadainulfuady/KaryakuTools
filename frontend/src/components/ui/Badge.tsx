import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant =
  | 'browser'
  | 'server'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'info'
  | 'error';

export interface BadgeProps {
  variant?: BadgeVariant;
  icon?: string;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  browser: 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]',
  server: 'bg-[var(--signal-sky-soft)] text-[var(--signal-sky-text)]',
  neutral: 'bg-[var(--bg-surface)] text-[var(--text-primary)]',
  success: 'bg-[var(--status-success-bg)] text-[var(--status-success)]',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info)]',
  error: 'bg-[var(--status-error-bg)] text-[var(--status-error)]',
};

export function Badge({
  variant = 'neutral',
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      style={{ boxShadow: 'var(--shadow-control-sm)' }}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-full)] border-[1.5px] border-[var(--ink-border)] text-[0.8125rem] font-bold leading-none',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon && <i className={cn('bx text-[0.95rem]', icon)} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
