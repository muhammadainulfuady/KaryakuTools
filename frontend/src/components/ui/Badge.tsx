import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'browser' | 'server' | 'neutral' | 'success' | 'warning';

export interface BadgeProps {
  variant?: BadgeVariant;
  icon?: string;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  browser:
    'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border-[var(--clay-border-light)]',
  server:
    'bg-[var(--signal-amber-soft)] text-[var(--signal-amber-soft-text)] border-[var(--clay-border-light)]',
  neutral:
    'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--clay-border-light)]',
  success:
    'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--clay-border-light)]',
  warning:
    'bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--clay-border-light)]',
};

export function Badge({
  variant = 'neutral',
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      style={{ boxShadow: 'var(--shadow-clay-badge)' }}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-full)] border text-[0.8125rem] font-semibold leading-none',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon && <i className={cn('bx text-[0.95rem]', icon)} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
