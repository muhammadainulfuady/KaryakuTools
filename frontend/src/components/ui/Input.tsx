import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  mono?: boolean;
}

export function Input({
  label,
  id,
  error,
  hint,
  prefix,
  suffix,
  mono = false,
  disabled,
  className,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = error ? `${inputId}-error` : undefined;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2 min-w-0">
      <label
        htmlFor={inputId}
        className="text-[0.875rem] font-semibold text-[var(--text-primary)]"
      >
        {label}
      </label>

      <div
        className={cn(
          error ? 'clay-recessed-error' : 'clay-recessed',
          'flex items-stretch min-h-12 rounded-[var(--radius-control)] transition-all duration-150',
          'focus-within:border-[var(--accent-primary)] focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/25',
          disabled && 'opacity-60',
        )}
      >
        {prefix && (
          <span className="inline-flex items-center px-3.5 text-[0.875rem] font-semibold text-[var(--text-secondary)] border-r border-[var(--border-default)] select-none shrink-0 font-mono-data">
            {prefix}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full min-w-0 bg-transparent px-3.5 py-2.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none',
            mono && 'font-mono-data',
            className,
          )}
          {...rest}
        />

        {suffix && (
          <span className="inline-flex items-center px-3 text-[0.875rem] text-[var(--text-secondary)] shrink-0">
            {suffix}
          </span>
        )}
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
