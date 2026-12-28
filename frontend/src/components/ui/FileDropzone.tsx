import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

export interface FileDropzoneProps {
  accept: string;
  maxSizeBytes: number;
  onFileSelect: (file: File) => void;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  error?: string | null;
  disabled?: boolean;
  className?: string;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(bytes % (1024 * 1024) === 0 ? 0 : 1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function FileDropzone({
  accept,
  maxSizeBytes,
  onFileSelect,
  title = 'Tarik file ke sini atau pilih dari perangkat',
  subtitle,
  buttonLabel = 'Pilih File',
  error,
  disabled = false,
  className,
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = error ?? localError;

  function processFile(file: File | undefined) {
    if (!file || disabled) return;

    if (file.size > maxSizeBytes) {
      setLocalError(
        `Ukuran file (${formatSize(file.size)}) melebihi batas maksimal ${formatSize(maxSizeBytes)}.`,
      );
      return;
    }

    setLocalError(null);
    onFileSelect(file);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    processFile(e.dataTransfer.files[0]);
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'clay-recessed flex flex-col items-center justify-center text-center gap-3 p-6 sm:p-8 rounded-[var(--radius-card)] border-2 border-dashed transition-colors duration-150',
          isDragging
            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
            : displayedError
              ? 'border-[var(--status-error)] bg-[var(--status-error-bg)]/50'
              : 'border-[var(--border-strong)]',
          disabled && 'opacity-60',
        )}
      >
        <span
          aria-hidden="true"
          style={{
            background: 'var(--clay-btn-secondary)',
            boxShadow: 'var(--shadow-clay-btn-secondary)',
          }}
          className="inline-flex items-center justify-center w-14 h-14 rounded-[18px] border border-[var(--clay-border-light)] text-[var(--accent-primary)]"
        >
          <i className="bx bx-cloud-upload text-[1.85rem]" />
        </span>

        <div className="space-y-1 max-w-md">
          <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)] m-0">
            {title}
          </p>
          <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">
            {subtitle ?? `Batas ukuran file maksimal ${formatSize(maxSizeBytes)}.`}
          </p>
        </div>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
        />

        <Button
          variant="secondary"
          leftIcon="bx-folder-open"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </Button>
      </div>

      {displayedError && (
        <div
          role="alert"
          className="clay-field-error flex items-center gap-2.5 px-3 py-2 text-[0.8125rem] font-semibold text-[var(--status-error)]"
        >
          <span
            aria-hidden="true"
            className="clay-emblem-error inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0"
          >
            <i className="bx bx-error-circle text-[0.95rem]" />
          </span>
          <span>{displayedError}</span>
        </div>
      )}
    </div>
  );
}
