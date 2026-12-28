import { useId, type SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly SelectOption[];
  hint?: string;
  error?: string;
}

export function Select({
  label,
  id,
  options,
  hint,
  error,
  disabled,
  className,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const errorId = error ? `${selectId}-error` : undefined;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label
        htmlFor={selectId}
        className="text-[0.875rem] font-semibold text-[var(--text-primary)]"
      >
        {label}
      </label>

      <div className="relative">
        <select
          id={selectId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            error ? 'clay-recessed-error' : 'clay-recessed',
            'w-full min-h-12 appearance-none rounded-[var(--radius-control)] pl-3.5 pr-10 py-2.5 text-[0.9375rem] text-[var(--text-primary)] transition-all duration-150',
            'focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/25 focus:outline-none',
            disabled && 'opacity-60',
            className,
          )}
          {...rest}
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        <i
          className="bx bx-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[1.25rem] text-[var(--text-secondary)]"
          aria-hidden="true"
        />
      </div>

      {error && (
        <div
          id={errorId}
          role="alert"
          className="clay-field-error flex items-center gap-2.5 px-3 py-2 text-[0.8125rem] font-semibold text-[var(--status-error)]"
        >
          <span
            aria-hidden="true"
            className="clay-emblem-error inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0"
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
