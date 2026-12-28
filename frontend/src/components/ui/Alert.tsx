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
  { surface: string; emblem: string; icon: string }
> = {
  info: {
    surface: 'clay-alert-info',
    emblem: 'clay-emblem-info',
    icon: 'bx-info-circle',
  },
  success: {
    surface: 'clay-alert-success',
    emblem: 'clay-emblem-success',
    icon: 'bx-check',
  },
  warning: {
    surface: 'clay-alert-warning',
    emblem: 'clay-emblem-warning',
    icon: 'bx-error',
  },
  error: {
    surface: 'clay-alert-error',
    emblem: 'clay-emblem-error',
    icon: 'bx-error-circle',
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
      className={cn(
        'clay-alert flex flex-col sm:flex-row sm:items-start gap-3.5 p-4 sm:p-5',
        cfg.surface,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex items-center justify-center w-9 h-9 rounded-[12px] shrink-0 border border-[var(--clay-border-colored)]',
          cfg.emblem,
        )}
      >
        <i className={cn('bx text-[1.2rem]', cfg.icon)} />
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        {title && (
          <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0">
            {title}
          </p>
        )}
        <div className="text-[0.875rem] text-[var(--text-secondary)] leading-relaxed">
          {children}
        </div>
      </div>
      {action && <div className="shrink-0 self-start sm:self-center">{action}</div>}
    </div>
  );
}
