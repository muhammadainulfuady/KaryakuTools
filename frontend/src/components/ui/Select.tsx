import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: string;
  options: readonly SelectOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom accessible Claymorphism 3D Dropdown Listbox.
 * Menggantikan popup <select> bawaan OS agar dropdown ikut memiliki kedalaman 3D,
 * sudut membulat halus, dan dukungan keyboard penuh (ArrowUp/Down, Enter, Space, Escape).
 */
export function Select({
  label,
  id,
  options,
  value,
  onChange,
  placeholder = 'Pilih salah satu...',
  hint,
  error,
  disabled = false,
  className,
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? autoId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;
  const errorId = error ? `${triggerId}-error` : undefined;
  const hintId = hint ? `${triggerId}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value && !o.disabled),
    ),
  );

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  function findNextEnabledIndex(start: number, direction: 1 | -1): number {
    if (options.length === 0) return -1;
    let idx = start;
    for (let step = 0; step < options.length; step++) {
      idx = (idx + direction + options.length) % options.length;
      if (!options[idx]?.disabled) {
        return idx;
      }
    }
    return -1;
  }

  function openMenu() {
    if (disabled) return;
    const currentIdx = options.findIndex((o) => o.value === value && !o.disabled);
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : findNextEnabledIndex(-1, 1));
    setOpen(true);
  }

  function selectIndex(idx: number) {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = findNextEnabledIndex(highlightedIndex, 1);
      if (next >= 0) setHighlightedIndex(next);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = findNextEnabledIndex(highlightedIndex, -1);
      if (prev >= 0) setHighlightedIndex(prev);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = findNextEnabledIndex(-1, 1);
      if (first >= 0) setHighlightedIndex(first);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = findNextEnabledIndex(0, -1);
      if (last >= 0) setHighlightedIndex(last);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectIndex(highlightedIndex);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapperRef} className={cn('flex flex-col gap-2 min-w-0', className)}>
      <label
        id={labelId}
        htmlFor={triggerId}
        className="text-[0.875rem] font-semibold text-[var(--text-primary)]"
      >
        {label}
      </label>

      <div className="relative">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-labelledby={labelId}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={handleKeyDown}
          className={cn(
            error ? 'clay-recessed-error' : 'clay-recessed',
            'w-full min-h-12 flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3.5 py-2.5 text-left text-[0.9375rem] transition-all duration-150',
            open && 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/25',
            disabled && 'opacity-60',
          )}
        >
          <span
            className={cn(
              'truncate',
              selectedOption
                ? 'text-[var(--text-primary)] font-medium'
                : 'text-[var(--text-muted)]',
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <i
            className={cn(
              'bx bx-chevron-down text-[1.25rem] text-[var(--text-secondary)] shrink-0 transition-transform duration-150',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        </button>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            style={{
              background: 'var(--clay-card-ceramic)',
              boxShadow: 'var(--shadow-clay-popover)',
            }}
            className="absolute left-0 right-0 top-full mt-2 z-40 list-none m-0 p-1.5 rounded-[20px] border-[1.5px] border-[var(--clay-border-light)] max-h-64 overflow-y-auto space-y-1"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isHighlighted = index === highlightedIndex;
              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  onMouseEnter={() => {
                    if (!option.disabled) setHighlightedIndex(index);
                  }}
                  onClick={() => selectIndex(index)}
                  className={cn(
                    'flex items-center justify-between gap-2 min-h-11 px-3.5 py-2 rounded-[13px] text-[0.9375rem] transition-all duration-150 select-none',
                    option.disabled
                      ? 'opacity-45 cursor-not-allowed text-[var(--text-muted)]'
                      : 'cursor-pointer',
                    isSelected
                      ? 'clay-btn-primary font-semibold'
                      : isHighlighted
                        ? 'bg-[var(--bg-hover)] text-[var(--text-primary)] font-medium'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <i className="bx bx-check text-[1.2rem] shrink-0" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ul>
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
