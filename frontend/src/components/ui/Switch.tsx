import { useId } from 'react';
import { cn } from '../../utils/cn';

export interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export function Switch({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  id,
}: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const descId = description ? `${switchId}-desc` : undefined;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 min-h-11 py-1',
        disabled && 'opacity-60',
      )}
    >
      <div className="flex flex-col min-w-0">
        <label
          htmlFor={switchId}
          className={cn(
            'text-[0.9375rem] font-medium text-[var(--text-primary)]',
            disabled && 'cursor-not-allowed',
          )}
        >
          {label}
        </label>
        {description && (
          <span id={descId} className="text-[0.8125rem] text-[var(--text-muted)]">
            {description}
          </span>
        )}
      </div>

      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={descId}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="relative inline-flex items-center justify-center min-w-12 min-h-11 shrink-0 rounded-[var(--radius-sm)]"
      >
        <span
          aria-hidden="true"
          className={cn(
            'relative inline-flex h-6 w-11 items-center rounded-[var(--radius-full)] border transition-colors duration-150',
            checked
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
              : 'bg-[var(--bg-subtle)] border-[var(--border-strong)]',
          )}
        >
          <span
            className={cn(
              'inline-block h-4 w-4 rounded-[var(--radius-full)] transition-transform duration-150',
              checked
                ? 'translate-x-5 bg-[var(--accent-on-primary)]'
                : 'translate-x-1 bg-[var(--text-secondary)]',
            )}
          />
        </span>
      </button>
    </div>
  );
}
