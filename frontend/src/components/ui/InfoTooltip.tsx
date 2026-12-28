import { Popover } from '@base-ui/react/popover';
import { cn } from '../../utils/cn';

export interface InfoTooltipProps {
  label: string;
  content: string;
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/**
 * InfoTooltip (i) berbasis @base-ui/react/popover + Floating UI auto-positioning.
 * Mendukung tap/klik, Enter/Space, Escape, dan klik di luar area tanpa terpotong layar.
 */
export function InfoTooltip({
  label,
  content,
  align = 'end',
  className,
}: InfoTooltipProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={label}
        className={cn(
          'kt-btn kt-btn-outline inline-flex items-center justify-center min-w-11 min-h-11 rounded-[var(--radius-full)] text-[var(--accent-primary)]',
          className,
        )}
      >
        <i className="bx bx-info-circle text-[1.2rem]" aria-hidden="true" />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align={align} className="z-50">
          <Popover.Popup
            role="tooltip"
            className="kt-popover w-64 max-w-[82vw] p-3.5 text-[0.8125rem] leading-relaxed font-medium text-[var(--text-primary)] outline-none"
          >
            {content}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
