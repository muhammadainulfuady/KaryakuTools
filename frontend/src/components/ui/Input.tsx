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
    <div className="flex flex-col gap-1.5 min-w-0">
      <label
        htmlFor={inputId}
        className="text-[0.875rem] font-medium text-[var(--text-primary)]"
      >
        {label}
      </label>

      <div
        className={cn(
          'flex items-stretch min-h-11 rounded-[var(--radius-sm)] border bg-[var(--bg-surface)] transition-colors duration-150',
          'focus-within:border-[var(--accent-primary)] focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/25',
          error
            ? 'border-[var(--status-error)]'
            : 'border-[var(--border-strong)]',
          disabled && 'opacity-60 bg-[var(--bg-subtle)]',
        )}
      >
        {prefix && (
          <span className="inline-flex items-center px-3 text-[0.875rem] text-[var(--text-secondary)] bg-[var(--bg-subtle)] border-r border-[var(--border-default)] rounded-l-[calc(var(--radius-sm)-1px)] select-none shrink-0 font-mono-data">
            {prefix}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full min-w-0 bg-transparent px-3 py-2 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none',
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
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-[0.8125rem] font-medium text-[var(--status-error)]"
        >
          <i className="bx bx-error-circle text-[1rem] mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className="text-[0.8125rem] text-[var(--text-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
}
