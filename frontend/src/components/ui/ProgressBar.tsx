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
        'clay-card flex flex-col gap-3 p-4 sm:p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <i
            className="bx bx-loader-alt kt-spin text-[1.2rem] text-[var(--accent-primary)] shrink-0"
            aria-hidden="true"
          />
          <span className="text-[0.9375rem] font-semibold text-[var(--text-primary)] truncate">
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
            <Button variant="outline" size="sm" onClick={onCancel}>
              {cancelLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Recessed Clay Progress Track + Glossy 3D Fill */}
      <div
        role="progressbar"
        aria-label={stageLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isIndeterminate ? undefined : clamped}
        className="clay-recessed w-full h-3.5 rounded-[var(--radius-full)] overflow-hidden p-0.5"
      >
        {isIndeterminate ? (
          <div
            style={{ background: 'var(--clay-btn-primary)' }}
            className="h-full rounded-[var(--radius-full)] kt-progress-indeterminate"
          />
        ) : (
          <div
            style={{
              width: `${clamped}%`,
              background: 'var(--clay-btn-primary)',
            }}
            className="h-full rounded-[var(--radius-full)] transition-[width] duration-200"
          />
        )}
      </div>

      {detailText && (
        <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">{detailText}</p>
      )}
    </div>
  );
}
