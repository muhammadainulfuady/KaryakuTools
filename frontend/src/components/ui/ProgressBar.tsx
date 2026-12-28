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
        'clay-card clay-card-apricot flex flex-col gap-3.5 p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span
            aria-hidden="true"
            className="clay-emblem-info inline-flex items-center justify-center w-9 h-9 rounded-[12px] shrink-0 border border-[var(--clay-border-colored)]"
          >
            <i
              className={cn(
                'bx text-[1.2rem]',
                !isIndeterminate && clamped === 100
                  ? 'bx-check'
                  : 'bx-loader-alt kt-spin',
              )}
            />
          </span>
          <span className="text-[0.9375rem] font-bold text-[var(--text-primary)] truncate">
            {stageLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isIndeterminate && (
            <span
              style={{ boxShadow: 'var(--shadow-clay-badge)' }}
              className="px-3 py-1 rounded-[var(--radius-full)] bg-[var(--bg-surface)] border border-[var(--clay-border-light)] text-[0.875rem] font-bold font-mono-data text-[var(--accent-primary)]"
            >
              {clamped}%
            </span>
          )}
          {onCancel && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              {cancelLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Recessed Clay Progress Track + Glossy 3D Jelly Fill */}
      <div
        role="progressbar"
        aria-label={stageLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isIndeterminate ? undefined : clamped}
        className="clay-recessed w-full h-4 rounded-[var(--radius-full)] overflow-hidden p-0.5"
      >
        {isIndeterminate ? (
          <div className="clay-progress-fill h-full rounded-[var(--radius-full)] kt-progress-indeterminate" />
        ) : (
          <div
            style={{ width: `${clamped}%` }}
            className="clay-progress-fill h-full rounded-[var(--radius-full)] transition-[width] duration-200"
          />
        )}
      </div>

      {detailText && (
        <p className="text-[0.8125rem] text-[var(--text-secondary)] m-0">{detailText}</p>
      )}
    </div>
  );
}
