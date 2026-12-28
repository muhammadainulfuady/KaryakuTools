import { useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Alert,
  BeforeAfterSlider,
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
  }

  async function handleProcess() {
    if (!sourceFile) return;

    setError(undefined);
    resetResult();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgress({ stage: 'preparing', percent: 5 });

    try {
      const output = await runRemoveBackground({
        file: sourceFile,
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
      abortRef.current = null;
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

      const href = URL.createObjectURL(downloadBlob);
      const link = document.createElement('a');
      link.href = href;
      link.download = `${baseName}-nobg.${ext}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 1500);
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

        {sourceFile && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              leftIcon="bx-cut"
              disabled={processing}
              loading={processing}
              loadingText={isId ? 'Memproses...' : 'Processing...'}
              style={{ backgroundColor: REMOVE_BG_TOOL.theme.buttonBg }}
              onClick={() => void handleProcess()}
              className="w-full sm:w-auto"
            >
              {isId ? 'Hapus Background Sekarang' : 'Remove Background Now'}
            </Button>

            {!processing && (
              <Button
                variant="outline"
                size="sm"
                leftIcon="bx-refresh"
                onClick={() => {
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
            )}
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

          <div
            className="rounded-[14px] overflow-hidden"
            style={selectedBg ? { backgroundColor: selectedBg } : undefined}
          >
            <BeforeAfterSlider
              beforeSrc={sourceUrl}
              afterSrc={resultUrl}
              beforeLabel={isId ? 'Foto Asli' : 'Original'}
              afterLabel={isId ? 'Hasil' : 'Result'}
              checkerboard={!selectedBg}
            />
          </div>

          {/* Background color picker */}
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
                        ? 'kt-btn kt-btn-primary inline-flex items-center gap-2 min-h-10 px-3 text-[0.8125rem] font-bold'
                        : 'kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-10 px-3 text-[0.8125rem] font-bold'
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

              <label className="kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-10 px-3 text-[0.8125rem] font-bold cursor-pointer">
                <span>{isId ? 'Warna Lain' : 'Custom'}</span>
                <input
                  type="color"
                  value={customBg}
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
