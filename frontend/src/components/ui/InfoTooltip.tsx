import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

export interface InfoTooltipProps {
  label: string;
  content: string;
  align?: 'left' | 'right';
  className?: string;
}

/**
 * Tactile Claymorphism (i) InfoTooltip untuk progressive disclosure di kartu minimalis.
 * Mendukung tap/klik, Enter/Space, Escape untuk menutup, dan klik di luar area.
 */
export function InfoTooltip({
  label,
  content,
  align = 'right',
  className,
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className={cn('relative inline-flex', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="clay-btn clay-btn-outline inline-flex items-center justify-center min-w-11 min-h-11 rounded-[var(--radius-full)] text-[var(--accent-primary)]"
      >
        <i className="bx bx-info-circle text-[1.2rem]" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={tooltipId}
          role="tooltip"
          style={{
            background: 'var(--clay-card-ceramic)',
            boxShadow: 'var(--shadow-clay-popover)',
          }}
          className={cn(
            'absolute top-full mt-2 z-40 w-64 max-w-[80vw] p-3.5 rounded-[var(--radius-control)] border border-[var(--clay-border-light)] text-[0.8125rem] leading-relaxed text-[var(--text-primary)]',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}
