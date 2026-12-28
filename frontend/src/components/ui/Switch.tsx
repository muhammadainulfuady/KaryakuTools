import { Switch as BaseSwitch } from '@base-ui/react/switch';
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
        disabled && 'opacity-55',
      )}
    >
      <div className="flex flex-col min-w-0">
        <label
          htmlFor={switchId}
          className={cn(
            'text-[0.9375rem] font-bold text-[var(--text-primary)]',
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

      <BaseSwitch.Root
        id={switchId}
        checked={checked}
        disabled={disabled}
        aria-describedby={descId}
        onCheckedChange={(nextChecked) => onChange(nextChecked)}
        style={{ boxShadow: 'var(--shadow-control-sm)' }}
        className={cn(
          'relative inline-flex h-8 w-14 shrink-0 items-center rounded-[var(--radius-full)] border-2 border-[var(--ink-border)] p-0.5 transition-colors duration-150',
          'bg-[var(--bg-subtle)] data-[checked]:bg-[#2563eb]',
        )}
      >
        <BaseSwitch.Thumb
          className={cn(
            'block h-5.5 w-5.5 rounded-[var(--radius-full)] border-2 border-[var(--ink-border)] bg-[#ffffff] transition-transform duration-150',
            'translate-x-0.5 data-[checked]:translate-x-6',
          )}
        />
      </BaseSwitch.Root>
    </div>
  );
}
