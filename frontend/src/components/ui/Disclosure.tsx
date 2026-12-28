import { Collapsible } from '@base-ui/react/collapsible';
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
    <Collapsible.Root
      defaultOpen={defaultOpen}
      className={cn('kt-card overflow-hidden', className)}
    >
      <Collapsible.Trigger className="group w-full flex items-center justify-between gap-3 min-h-12 px-5 py-3 text-left text-[0.9375rem] font-bold text-[var(--text-primary)] bg-transparent hover:bg-[var(--bg-subtle)] transition-colors duration-150">
        <span className="flex flex-col min-w-0">
          <span>{title}</span>
          {subtitle && (
            <span className="text-[0.8125rem] font-medium text-[var(--text-muted)]">
              {subtitle}
            </span>
          )}
        </span>
        <i
          className="bx bx-chevron-down text-[1.25rem] text-[var(--text-secondary)] shrink-0 transition-transform duration-150 group-data-[panel-open]:rotate-180"
          aria-hidden="true"
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="px-5 pb-5 pt-3 border-t-2 border-[var(--ink-border)]">
        {children}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
