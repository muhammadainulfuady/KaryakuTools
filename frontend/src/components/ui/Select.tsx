import { Select as BaseSelect } from '@base-ui/react/select';
import { useId } from 'react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom accessible Dropdown berbasis @base-ui/react/select + Floating UI.
 * Menggantikan popup bawaan browser dengan menu Soft Tactile Matte yang rapi dan responsif.
 */
export function Select({
  label,
  id,
  options,
  value,
  onChange,
  placeholder = 'Pilih salah satu...',
  hint,
  error,
  disabled = false,
  className,
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const labelId = `${triggerId}-label`;
  const errorId = error ? `${triggerId}-error` : undefined;
  const hintId = hint ? `${triggerId}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div className={cn('flex flex-col gap-2 min-w-0', className)}>
      <label
        id={labelId}
        htmlFor={triggerId}
        className="text-[0.875rem] font-bold text-[var(--text-primary)]"
      >
        {label}
      </label>

      <BaseSelect.Root
        value={value}
        disabled={disabled}
        onValueChange={(nextValue) => {
          if (typeof nextValue === 'string') {
            onChange(nextValue);
          }
        }}
      >
        <BaseSelect.Trigger
          id={triggerId}
          aria-labelledby={labelId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            error ? 'kt-field-error-box' : 'kt-field',
            'w-full min-h-12 flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-[0.9375rem]',
            'data-[popup-open]:border-[var(--accent-primary)] data-[popup-open]:shadow-[3px_3px_0px_var(--accent-primary)]',
            disabled && 'opacity-55',
          )}
        >
          <span
            className={cn(
              'truncate',
              selectedOption
                ? 'text-[var(--text-primary)] font-semibold'
                : 'text-[var(--text-muted)]',
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <BaseSelect.Icon className="inline-flex shrink-0 text-[var(--text-secondary)]">
            <i className="bx bx-chevron-down text-[1.25rem]" aria-hidden="true" />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>

        <BaseSelect.Portal>
          <BaseSelect.Positioner sideOffset={8} alignItemWithTrigger={false} className="z-50">
            <BaseSelect.Popup className="kt-popover min-w-[var(--anchor-width)] max-h-64 overflow-y-auto p-1.5 space-y-1 outline-none">
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'flex items-center justify-between gap-2 min-h-11 px-3.5 py-2 rounded-[10px] text-[0.9375rem] font-medium outline-none select-none transition-colors duration-100',
                    'text-[var(--text-primary)] data-[highlighted]:bg-[var(--bg-subtle)]',
                    'data-[selected]:bg-[#2563eb] data-[selected]:text-[#ffffff] data-[selected]:font-bold data-[selected]:border-[1.5px] data-[selected]:border-[var(--ink-border)]',
                    'data-[disabled]:opacity-45 data-[disabled]:cursor-not-allowed',
                  )}
                >
                  <BaseSelect.ItemText className="truncate">
                    {option.label}
                  </BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className="inline-flex shrink-0">
                    <i className="bx bx-check text-[1.2rem]" aria-hidden="true" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>

      {error && (
        <div
          id={errorId}
          role="alert"
          className="kt-error-banner flex items-center gap-2.5 px-3 py-2 text-[0.8125rem] font-bold text-[var(--status-error)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-6 h-6 rounded-[7px] bg-[#e11d48] text-[#ffffff] border border-[var(--ink-border)] shrink-0"
          >
            <i className="bx bx-error-circle text-[0.95rem]" />
          </span>
          <span>{error}</span>
        </div>
      )}

      {hint && !error && (
        <p id={hintId} className="text-[0.8125rem] text-[var(--text-muted)] m-0">
          {hint}
        </p>
      )}
    </div>
  );
}
