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

function matchesAcceptSpec(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const fileName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  return tokens.some((token) => {
    if (token === '*/*') return true;
    if (token.startsWith('.')) {
      return fileName.endsWith(token);
    }
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, -1);
      return mime.startsWith(prefix);
    }
    return mime === token;
  });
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

    if (!matchesAcceptSpec(file, accept)) {
      setLocalError('Format file tidak didukung. Pilih file dengan format yang sesuai.');
      return;
    }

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
    if (!disabled) setIsDragging(true);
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
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center text-center gap-3 p-6 sm:p-8 rounded-[var(--radius-card)] border-2 border-dashed transition-colors duration-150',
          isDragging
            ? 'border-[#2563eb] bg-[var(--surface-sky)]'
            : displayedError
              ? 'border-[var(--status-error-fill)] bg-[var(--status-error-bg)]'
              : 'border-[var(--ink-border)] bg-[var(--bg-subtle)]',
          disabled && 'opacity-55',
        )}
      >
        <span
          aria-hidden="true"
          style={{ boxShadow: 'var(--shadow-control-sm)' }}
          className="inline-flex items-center justify-center w-13 h-13 rounded-[14px] border-2 border-[var(--ink-border)] bg-[var(--surface-sky)] text-[var(--accent-primary)]"
        >
          <i className="bx bx-cloud-upload text-[1.75rem]" />
        </span>

        <div className="space-y-1 max-w-md">
          <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0">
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
          className="kt-error-banner flex items-center gap-2.5 px-3 py-2 text-[0.8125rem] font-bold text-[var(--status-error)]"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-6 h-6 rounded-[7px] bg-[#e11d48] text-[#ffffff] border border-[var(--ink-border)] shrink-0"
          >
            <i className="bx bx-error-circle text-[0.95rem]" />
          </span>
          <span>{displayedError}</span>
        </div>
      )}
    </div>
  );
}
