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
            'text-[0.9375rem] font-semibold text-[var(--text-primary)]',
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
        className="relative inline-flex items-center justify-center min-w-14 min-h-11 shrink-0 rounded-[var(--radius-full)]"
      >
        <span
          aria-hidden="true"
          style={
            checked
              ? {
                  background: 'var(--clay-btn-primary)',
                  boxShadow: 'var(--shadow-clay-btn-primary)',
                }
              : {
                  background: 'var(--bg-subtle)',
                  boxShadow: 'var(--shadow-clay-recessed)',
                }
          }
          className={cn(
            'relative inline-flex h-7 w-12 items-center rounded-[var(--radius-full)] border transition-all duration-150',
            checked
              ? 'border-[var(--clay-border-colored)]'
              : 'border-[var(--border-strong)]',
          )}
        >
          <span
            style={{ boxShadow: 'var(--shadow-clay-btn-outline)' }}
            className={cn(
              'inline-block h-5 w-5 rounded-[var(--radius-full)] bg-[#ffffff] transition-transform duration-150',
              checked ? 'translate-x-6' : 'translate-x-1',
            )}
          />
        </span>
      </button>
    </div>
  );
}
