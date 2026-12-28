import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const VARIANT_CONFIG: Record<
  AlertVariant,
  { container: string; icon: string; iconColor: string }
> = {
  info: {
    container:
      'bg-[var(--status-info-bg)] border-[var(--clay-border-light)] text-[var(--text-primary)]',
    icon: 'bx-info-circle',
    iconColor: 'text-[var(--status-info)]',
  },
  success: {
    container:
      'bg-[var(--status-success-bg)] border-[var(--clay-border-light)] text-[var(--text-primary)]',
    icon: 'bx-check-circle',
    iconColor: 'text-[var(--status-success)]',
  },
  warning: {
    container:
      'bg-[var(--status-warning-bg)] border-[var(--clay-border-light)] text-[var(--text-primary)]',
    icon: 'bx-error',
    iconColor: 'text-[var(--status-warning)]',
  },
  error: {
    container:
      'bg-[var(--status-error-bg)] border-[var(--clay-border-light)] text-[var(--text-primary)]',
    icon: 'bx-error-circle',
    iconColor: 'text-[var(--status-error)]',
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  action,
  className,
}: AlertProps) {
  const cfg = VARIANT_CONFIG[variant];
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      style={{ boxShadow: 'var(--shadow-clay-badge)' }}
      className={cn(
        'flex flex-col sm:flex-row sm:items-start gap-3 p-4 rounded-[var(--radius-control)] border-[1.5px]',
        cfg.container,
        className,
      )}
    >
      <i
        className={cn('bx text-[1.3rem] mt-0.5 shrink-0', cfg.icon, cfg.iconColor)}
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0 space-y-1">
        {title && (
          <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)] m-0">
            {title}
          </p>
        )}
        <div className="text-[0.875rem] text-[var(--text-secondary)]">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
