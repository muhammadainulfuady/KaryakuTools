import { useId } from 'react';
import { cn } from '../../utils/cn';

export interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  valueDisplay?: string;
  hint?: string;
  disabled?: boolean;
  id?: string;
}

export function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  valueDisplay,
  hint,
  disabled = false,
  id,
}: SliderProps) {
  const autoId = useId();
  const sliderId = id ?? autoId;
  const hintId = hint ? `${sliderId}-hint` : undefined;

  return (
    <div className={cn('flex flex-col gap-1.5 min-w-0', disabled && 'opacity-60')}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={sliderId}
          className="text-[0.875rem] font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
        <span className="text-[0.875rem] font-semibold font-mono-data text-[var(--accent-soft-text)] bg-[var(--accent-soft)] px-2 py-0.5 rounded-[var(--radius-sm)]">
          {valueDisplay ?? String(value)}
        </span>
      </div>

      <div className="flex items-center min-h-11">
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-describedby={hintId}
          onChange={(e) => onChange(Number(e.target.value))}
          className="kt-slider"
        />
      </div>

      <div className="flex items-center justify-between text-[0.75rem] text-[var(--text-muted)] font-mono-data">
        <span>{min}</span>
        <span>{max}</span>
      </div>

      {hint && (
        <p id={hintId} className="text-[0.8125rem] text-[var(--text-muted)]">
          {hint}
        </p>
      )}
    </div>
  );
}
