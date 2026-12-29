import { useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Alert,
  Badge,
  Button,
  Card,
  FileDropzone,
  ProgressBar,
} from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  compositeSolidBackground,
  MAX_REMOVE_BG_BYTES,
  runRemoveBackground,
  type RemoveBgProgress,
} from '../engines/removeBg';
import { useLanguage } from '../i18n';
import { triggerBlobDownload } from '../utils/triggerDownload';

const REMOVE_BG_TOOL = TOOLS_CATALOG.find((item) => item.id === 'remove-bg')!;

interface BgPreset {
  id: string;
  labelId: string;
  labelEn: string;
  color: string | null;
}

const BG_PRESETS: readonly BgPreset[] = [
  { id: 'transparent', labelId: 'Transparan', labelEn: 'Transparent', color: null },
  { id: 'white', labelId: 'Putih', labelEn: 'White', color: '#ffffff' },
  { id: 'red', labelId: 'Merah Pas Foto', labelEn: 'ID Red', color: '#dc2626' },
  { id: 'blue', labelId: 'Biru Pas Foto', labelEn: 'ID Blue', color: '#2563eb' },
];

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function RemoveBgPage() {
  const { language } = useLanguage();
  const isId = language === 'id';

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [selectedBg, setSelectedBg] = useState<string | null>(null);
  const [customBg, setCustomBg] = useState('#fef3c7');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<RemoveBgProgress | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [exporting, setExporting] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [sourceUrl, resultUrl]);

  function resetResult() {
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
    setResultBlob(null);
    setSelectedBg(null);
  }

  function handleSelectFile(file: File) {
    setError(undefined);
    resetResult();
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceFile(file);
    setSourceUrl(URL.createObjectURL(file));
    void processFile(file);
  }

  async function processFile(file: File) {
    abortRef.current?.abort();
    setError(undefined);
    resetResult();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgress({ stage: 'preparing', percent: 5 });

    try {
      const output = await runRemoveBackground({
        file,
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
      });

      setResultBlob(output.transparentBlob);
      setResultUrl(URL.createObjectURL(output.transparentBlob));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(isId ? 'Proses hapus latar dibatalkan.' : 'Background removal was canceled.');
      } else if (err instanceof Error && err.message === 'FILE_TOO_LARGE') {
        setError(
          isId
            ? 'Ukuran foto melebihi batas aman 15 MB.'
            : 'Photo exceeds the 15 MB safe limit.',
        );
      } else {
        setError(
          isId
            ? 'Gagal memproses foto. Pastikan format JPG, PNG, atau WebP valid dan koneksi awal tersedia untuk menyiapkan alat.'
            : 'Could not process the photo. Please check the image format and try again.',
        );
      }
    } finally {
      setProcessing(false);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }

  async function handleDownload(asJpg: boolean) {
    if (!resultBlob) return;
    setExporting(true);
    try {
      const baseName =
        sourceFile?.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 48) ||
        'karyakutools-nobg';

      let downloadBlob = resultBlob;
      let ext = 'png';

      if (selectedBg) {
        downloadBlob = await compositeSolidBackground(
          resultBlob,
          selectedBg,
          asJpg ? 'image/jpeg' : 'image/png',
        );
        ext = asJpg ? 'jpg' : 'png';
      } else if (asJpg) {
        downloadBlob = await compositeSolidBackground(resultBlob, '#ffffff', 'image/jpeg');
        ext = 'jpg';
      }

      triggerBlobDownload(downloadBlob, `${baseName}-nobg.${ext}`);
    } finally {
      setExporting(false);
    }
  }

  const progressLabel =
    progress?.stage === 'preparing'
      ? isId
        ? 'Menyiapkan alat pemisah latar di perangkat Anda (unduhan awal sekali saja)...'
        : 'Preparing background remover on your device (one-time setup)...'
      : isId
        ? 'Sedang menghapus latar belakang foto...'
        : 'Removing photo background...';

  return (
    <ToolPageShell tool={REMOVE_BG_TOOL}>
      <Card
        padding="md"
        style={{ backgroundColor: REMOVE_BG_TOOL.theme.cardBg }}
        className="space-y-4"
      >
        {!sourceFile ? (
          <FileDropzone
            title={isId ? 'Pilih foto dari perangkat Anda' : 'Choose a photo from your device'}
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            maxSizeBytes={MAX_REMOVE_BG_BYTES}
            subtitle={
              isId
                ? 'Mendukung JPG, PNG, atau WebP hingga 15 MB. Foto diproses langsung di perangkat Anda.'
                : 'Supports JPG, PNG, or WebP up to 15 MB. Processed directly on your device.'
            }
            buttonLabel={isId ? 'Pilih Foto' : 'Choose Photo'}
            disabled={processing}
            onFileSelect={handleSelectFile}
          />
        ) : (
          sourceUrl && (
            resultUrl ? (
              <div className="p-3 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex items-center gap-3">
                <img
                  src={sourceUrl}
                  alt={sourceFile.name}
                  className="w-14 h-14 rounded-[8px] border border-[var(--ink-border)] object-cover shrink-0 bg-[var(--bg-subtle)]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.875rem] font-bold text-[var(--text-primary)] m-0 truncate">
                    {sourceFile.name}
                  </p>
                  <p className="font-mono-data text-[0.8125rem] text-[var(--text-muted)] m-0">
                    {formatFileSize(sourceFile.size)}
                  </p>
                </div>
              </div>
            ) : (
              <figure className="m-0 w-fit max-w-full mx-auto rounded-[14px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] overflow-hidden">
                <figcaption className="px-3.5 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex items-center justify-between gap-3">
                  <span className="text-[0.875rem] font-bold text-[var(--text-primary)] truncate max-w-[240px]">
                    {sourceFile.name}
                  </span>
                  <span className="font-mono-data text-[0.8125rem] text-[var(--text-muted)] shrink-0">
                    {formatFileSize(sourceFile.size)}
                  </span>
                </figcaption>
                <img
                  src={sourceUrl}
                  alt={isId ? 'Pratinjau foto yang dipilih' : 'Selected photo preview'}
                  className="block max-w-full max-h-[340px] w-auto h-auto mx-auto"
                />
              </figure>
            )
          )
        )}

        {sourceFile && !processing && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-center gap-2.5">
            {!resultUrl && (
              <Button
                variant="primary"
                size="sm"
                leftIcon="bx-refresh"
                style={{ backgroundColor: REMOVE_BG_TOOL.theme.buttonBg }}
                onClick={() => void processFile(sourceFile)}
                className="w-full sm:w-auto"
              >
                {isId ? 'Coba Lagi' : 'Try Again'}
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-refresh"
              onClick={() => {
                abortRef.current?.abort();
                if (sourceUrl) URL.revokeObjectURL(sourceUrl);
                setSourceFile(null);
                setSourceUrl(null);
                resetResult();
                setError(undefined);
              }}
              className="w-full sm:w-auto"
            >
              {isId ? 'Ganti Foto' : 'Change Photo'}
            </Button>
          </div>
        )}
      </Card>

      {processing && progress && (
        <ProgressBar
          stageLabel={progressLabel}
          value={progress.percent}
          onCancel={() => abortRef.current?.abort()}
          cancelLabel={isId ? 'Batal' : 'Cancel'}
        />
      )}

      {error && (
        <Alert variant="error" title={isId ? 'Perhatian' : 'Notice'}>
          {error}
        </Alert>
      )}

      {sourceUrl && resultUrl && !processing && (
        <Card variant="ceramic" padding="md" className="space-y-4" aria-live="polite">
          <h2 className="m-0">
            {isId ? 'Hasil Hapus Background' : 'Background Removed Result'}
          </h2>

          {/* Dua foto berdampingan pas ukuran gambar (tanpa jarak kosong berlebih di sisi/bawah) */}
          <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <figure className="m-0 rounded-[14px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)] overflow-hidden flex flex-col">
              <figcaption className="px-3.5 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                <span className="text-[0.875rem] font-bold text-[var(--text-primary)]">
                  {isId ? 'Foto Asli' : 'Original Photo'}
                </span>
                <Badge variant="neutral">{isId ? 'Sebelum' : 'Before'}</Badge>
              </figcaption>
              <div className="flex items-center justify-center bg-[var(--bg-subtle)]">
                <img
                  src={sourceUrl}
                  alt={isId ? 'Foto asli sebelum dihapus latarnya' : 'Original photo before background removal'}
                  className="block max-w-full max-h-[440px] w-auto h-auto"
                />
              </div>
            </figure>

            <figure className="m-0 rounded-[14px] border-2 border-[var(--ink-border)] bg-[var(--bg-subtle)] overflow-hidden flex flex-col">
              <figcaption className="px-3.5 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                <span className="text-[0.875rem] font-bold text-[var(--text-primary)]">
                  {isId ? 'Hasil' : 'Result'}
                </span>
                <Badge variant="success">
                  {selectedBg
                    ? selectedBg.toUpperCase()
                    : isId
                      ? 'Transparan'
                      : 'Transparent'}
                </Badge>
              </figcaption>
              <div className="flex items-center justify-center bg-[var(--bg-subtle)]">
                <div
                  data-testid="remove-bg-result-preview"
                  className={
                    selectedBg
                      ? 'inline-flex items-center justify-center overflow-hidden transition-colors duration-150'
                      : 'inline-flex items-center justify-center overflow-hidden bg-checkerboard'
                  }
                  style={selectedBg ? { backgroundColor: selectedBg } : undefined}
                >
                  <img
                    src={resultUrl}
                    alt={isId ? 'Foto hasil hapus background' : 'Photo after background removal'}
                    className="block max-w-full max-h-[440px] w-auto h-auto"
                  />
                </div>
              </div>
            </figure>
          </div>

          {/* Background color picker (realtime ke panel Hasil) */}
          <div className="space-y-2.5">
            <span className="text-[0.875rem] font-bold text-[var(--text-primary)] block">
              {isId ? 'Pilih warna latar hasil:' : 'Choose result background:'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {BG_PRESETS.map((preset) => {
                const active = selectedBg === preset.color;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedBg(preset.color)}
                    className={
                      active
                        ? 'kt-btn kt-btn-primary inline-flex items-center gap-2 min-h-11 px-3.5 text-[0.8125rem] font-bold'
                        : 'kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-11 px-3.5 text-[0.8125rem] font-bold'
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={
                        preset.color
                          ? 'w-4 h-4 rounded-full border border-[var(--ink-border)]'
                          : 'w-4 h-4 rounded-full border border-[var(--ink-border)] bg-checkerboard'
                      }
                      style={preset.color ? { backgroundColor: preset.color } : undefined}
                    />
                    <span>{isId ? preset.labelId : preset.labelEn}</span>
                  </button>
                );
              })}

              <label
                className={
                  selectedBg !== null && !BG_PRESETS.some((p) => p.color === selectedBg)
                    ? 'kt-btn kt-btn-primary inline-flex items-center gap-2 min-h-11 px-3.5 text-[0.8125rem] font-bold cursor-pointer'
                    : 'kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-11 px-3.5 text-[0.8125rem] font-bold cursor-pointer'
                }
              >
                <span>{isId ? 'Warna Lain' : 'Custom'}</span>
                <input
                  type="color"
                  value={customBg}
                  onInput={(e) => {
                    const nextColor = (e.target as HTMLInputElement).value;
                    setCustomBg(nextColor);
                    setSelectedBg(nextColor);
                  }}
                  onChange={(e) => {
                    setCustomBg(e.target.value);
                    setSelectedBg(e.target.value);
                  }}
                  aria-label={isId ? 'Pilih warna latar kustom' : 'Pick custom background color'}
                  className="w-6 h-6 rounded border border-[var(--ink-border)] bg-transparent p-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button
              variant="success"
              size="sm"
              leftIcon="bx-download"
              loading={exporting}
              onClick={() => void handleDownload(false)}
              className="w-full sm:w-auto"
            >
              {selectedBg
                ? isId
                  ? 'Unduh PNG Berwarna'
                  : 'Download Colored PNG'
                : isId
                  ? 'Unduh PNG Transparan'
                  : 'Download Transparent PNG'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-image"
              loading={exporting}
              onClick={() => void handleDownload(true)}
              className="w-full sm:w-auto"
            >
              {isId ? 'Unduh JPG' : 'Download JPG'}
            </Button>
          </div>
        </Card>
      )}
    </ToolPageShell>
  );
}
