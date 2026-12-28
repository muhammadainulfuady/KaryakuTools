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
        'flex flex-col items-center justify-center text-center gap-3 px-6 py-8 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-subtle)]',
        className,
      )}
    >
      <i
        className={cn('bx text-[2rem] text-[var(--text-secondary)]', icon)}
        aria-hidden="true"
      />
      <div className="space-y-1 max-w-md">
        <h3 className="text-[1rem] font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="text-[0.875rem] text-[var(--text-secondary)]">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
