import { cn } from '../../utils/cn';
import { Button } from './Button';

export interface ProgressBarProps {
  value: number | 'indeterminate';
  stageLabel: string;
  detailText?: string;
  onCancel?: () => void;
  cancelLabel?: string;
  className?: string;
}

export function ProgressBar({
  value,
  stageLabel,
  detailText,
  onCancel,
  cancelLabel = 'Batal',
  className,
}: ProgressBarProps) {
  const isIndeterminate = value === 'indeterminate';
  const clamped = isIndeterminate ? 0 : Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div
      className={cn(
        'flex flex-col gap-3 p-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <i
            className="bx bx-loader-alt kt-spin text-[1.15rem] text-[var(--accent-primary)] shrink-0"
            aria-hidden="true"
          />
          <span className="text-[0.9375rem] font-medium text-[var(--text-primary)] truncate">
            {stageLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {!isIndeterminate && (
            <span className="text-[0.875rem] font-semibold font-mono-data text-[var(--text-primary)]">
              {clamped}%
            </span>
          )}
          {onCancel && (
            <Button variant="secondary" size="sm" onClick={onCancel}>
              {cancelLabel}
            </Button>
          )}
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={stageLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isIndeterminate ? undefined : clamped}
        className="w-full h-2.5 rounded-[var(--radius-full)] bg-[var(--border-default)] overflow-hidden"
      >
        {isIndeterminate ? (
          <div className="h-full rounded-[var(--radius-full)] bg-[var(--accent-primary)] kt-progress-indeterminate" />
        ) : (
          <div
            className="h-full rounded-[var(--radius-full)] bg-[var(--accent-primary)] transition-[width] duration-200"
            style={{ width: `${clamped}%` }}
          />
        )}
      </div>

      {detailText && (
        <p className="text-[0.8125rem] text-[var(--text-muted)]">{detailText}</p>
      )}
    </div>
  );
}
