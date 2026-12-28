import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { cn } from '../../utils/cn';

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  count?: number;
}

export interface TabsProps {
  items: readonly TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  ariaLabel,
  className,
}: TabsProps) {
  return (
    <BaseTabs.Root
      value={activeId}
      onValueChange={(next) => {
        if (typeof next === 'string') {
          onChange(next);
        }
      }}
    >
      <BaseTabs.List
        activateOnFocus
        aria-label={ariaLabel}
        style={{ boxShadow: 'var(--shadow-control-sm)' }}
        className={cn(
          'inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-control)] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] max-w-full',
          className,
        )}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.id}
            value={item.id}
            className={cn(
              'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-[9px] text-[0.875rem] font-bold transition-all duration-100 select-none',
              'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
              'data-[selected]:bg-[#2563eb] data-[selected]:text-[#ffffff] data-[selected]:border-[1.5px] data-[selected]:border-[var(--ink-border)]',
            )}
          >
            {item.icon && (
              <i className={cn('bx text-[1.1rem]', item.icon)} aria-hidden="true" />
            )}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="text-[0.75rem] font-mono-data px-1.5 py-0.5 rounded-[6px] bg-black/10">
                {item.count}
              </span>
            )}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
    </BaseTabs.Root>
  );
}
