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
    'bg-[var(--accent-soft)] text-[var(--accent-soft-text)] border-[var(--accent-primary)]/25',
  server:
    'bg-[var(--signal-amber-soft)] text-[var(--signal-amber-soft-text)] border-[var(--signal-amber)]/30',
  neutral:
    'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-default)]',
  success:
    'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]/30',
  warning:
    'bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning)]/35',
};

export function Badge({
  variant = 'neutral',
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-sm)] border text-[0.8125rem] font-medium leading-none',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {icon && <i className={cn('bx text-[0.95rem]', icon)} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
