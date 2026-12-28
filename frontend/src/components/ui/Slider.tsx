import { Slider as BaseSlider } from '@base-ui/react/slider';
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
  const labelId = `${id ?? autoId}-label`;
  const hintId = hint ? `${id ?? autoId}-hint` : undefined;

  return (
    <div className={cn('flex flex-col gap-2 min-w-0', disabled && 'opacity-55')}>
      <div className="flex items-baseline justify-between gap-2">
        <span
          id={labelId}
          className="text-[0.875rem] font-bold text-[var(--text-primary)]"
        >
          {label}
        </span>
        <span
          style={{ boxShadow: 'var(--shadow-control-sm)' }}
          className="text-[0.8125rem] font-bold font-mono-data text-[var(--text-primary)] bg-[var(--surface-sky)] border-[1.5px] border-[var(--ink-border)] px-2.5 py-0.5 rounded-[8px]"
        >
          {valueDisplay ?? String(value)}
        </span>
      </div>

      <BaseSlider.Root
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-labelledby={labelId}
        aria-describedby={hintId}
        onValueChange={(val) => {
          const next = Array.isArray(val) ? val[0] : val;
          if (typeof next === 'number') {
            onChange(next);
          }
        }}
        className="w-full"
      >
        <BaseSlider.Control className="flex items-center min-h-11 w-full touch-none select-none">
          <BaseSlider.Track className="relative h-3 w-full rounded-[var(--radius-full)] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)]">
            <BaseSlider.Indicator className="h-full rounded-[var(--radius-full)] bg-[#2563eb]" />
            <BaseSlider.Thumb
              aria-label={label}
              style={{ boxShadow: 'var(--shadow-control-sm)' }}
              className="h-6 w-6 rounded-[8px] border-2 border-[var(--ink-border)] bg-[#ffffff] hover:bg-[var(--surface-sky)] focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] focus-visible:outline-offset-2"
            />
          </BaseSlider.Track>
        </BaseSlider.Control>
      </BaseSlider.Root>

      <div className="flex items-center justify-between text-[0.75rem] font-semibold text-[var(--text-muted)] font-mono-data">
        <span>{min}</span>
        <span>{max}</span>
      </div>

      {hint && (
        <p id={hintId} className="text-[0.8125rem] text-[var(--text-muted)] m-0">
          {hint}
        </p>
      )}
    </div>
  );
}
