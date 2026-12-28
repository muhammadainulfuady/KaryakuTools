import { useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  showCount?: boolean;
}

export function Textarea({
  label,
  id,
  error,
  hint,
  showCount = false,
  maxLength,
  value,
  defaultValue,
  disabled,
  rows = 4,
  className,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const errorId = error ? `${textareaId}-error` : undefined;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const currentLength =
    typeof value === 'string'
      ? value.length
      : typeof defaultValue === 'string'
        ? defaultValue.length
        : 0;

  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={textareaId}
          className="text-[0.875rem] font-semibold text-[var(--text-primary)]"
        >
          {label}
        </label>
        {showCount && (
          <span
            className="text-[0.8125rem] text-[var(--text-muted)] font-mono-data"
            aria-live="polite"
          >
            {maxLength ? `${currentLength} / ${maxLength}` : `${currentLength} karakter`}
          </span>
        )}
      </div>

      <textarea
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          error ? 'clay-recessed-error' : 'clay-recessed',
          'w-full min-w-0 rounded-[var(--radius-control)] px-3.5 py-2.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150 resize-y',
          'focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/25 focus:outline-none',
          disabled && 'opacity-60',
          className,
        )}
        {...rest}
      />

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
