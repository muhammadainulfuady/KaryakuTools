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
          'flex flex-col items-center justify-center text-center gap-3 p-6 sm:p-8 rounded-[var(--radius-lg)] border-2 border-dashed transition-colors duration-150',
          isDragging
            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
            : displayedError
              ? 'border-[var(--status-error)] bg-[var(--status-error-bg)]/40'
              : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]',
          disabled && 'opacity-60',
        )}
      >
        <i
          className={cn(
            'bx bx-cloud-upload text-[2.25rem]',
            isDragging ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]',
          )}
          aria-hidden="true"
        />

        <div className="space-y-1 max-w-md">
          <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">
            {title}
          </p>
          <p className="text-[0.8125rem] text-[var(--text-muted)]">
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
        <p
          role="alert"
          className="flex items-start gap-1.5 text-[0.8125rem] font-medium text-[var(--status-error)]"
        >
          <i className="bx bx-error-circle text-[1rem] mt-0.5 shrink-0" aria-hidden="true" />
          <span>{displayedError}</span>
        </p>
      )}
    </div>
  );
}
