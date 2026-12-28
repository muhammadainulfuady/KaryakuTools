import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'clay-recessed flex flex-col items-center justify-center text-center gap-3 px-6 py-8 rounded-[var(--radius-card)]',
        className,
      )}
    >
      <span
        aria-hidden="true"
        style={{
          background: 'var(--clay-btn-secondary)',
          boxShadow: 'var(--shadow-clay-btn-secondary)',
        }}
        className="inline-flex items-center justify-center w-12 h-12 rounded-[16px] border border-[var(--clay-border-light)] text-[var(--accent-primary)]"
      >
        <i className={cn('bx text-[1.5rem]', icon)} />
      </span>
      <div className="space-y-1 max-w-md">
        <h3 className="text-[1rem] font-semibold text-[var(--text-primary)] m-0">
          {title}
        </h3>
        <p className="text-[0.875rem] text-[var(--text-secondary)] m-0">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
