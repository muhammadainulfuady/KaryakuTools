import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface DisclosureProps {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

export function Disclosure({
  title,
  subtitle,
  defaultOpen = false,
  children,
  className,
}: DisclosureProps) {
  return (
    <details
      open={defaultOpen}
      className={cn(
        'group rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)]',
        className,
      )}
    >
      <summary className="list-none flex items-center justify-between gap-3 min-h-11 px-4 py-2.5 text-[0.9375rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] rounded-[var(--radius-md)] transition-colors duration-150">
        <span className="flex flex-col min-w-0">
          <span>{title}</span>
          {subtitle && (
            <span className="text-[0.8125rem] font-normal text-[var(--text-muted)]">
              {subtitle}
            </span>
          )}
        </span>
        <i
          className="bx bx-chevron-down text-[1.25rem] text-[var(--text-secondary)] shrink-0 transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="px-4 pb-4 pt-3 border-t border-[var(--border-default)]">
        {children}
      </div>
    </details>
  );
}
