import { useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Alert,
  Badge,
  BeforeAfterSlider,
  Button,
  Card,
  FileDropzone,
  ProgressBar,
} from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  computeTargetDimensions,
  exportDataUrlAsBlob,
  isFactorAllowedForInput,
  MAX_UPSCALE_INPUT_BYTES,
  MAX_UPSCALE_INPUT_DIMENSION,
  readImageDimensions,
  runImageUpscale,
  type ImageDimensions,
  type UpscaleFactor,
  type UpscaleProgress,
} from '../engines/upscaler';
import { useLanguage } from '../i18n';

const UPSCALE_TOOL = TOOLS_CATALOG.find((item) => item.id === 'upscale')!;

export function UpscalerPage() {
  const { language } = useLanguage();
  const isId = language === 'id';

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [inputDims, setInputDims] = useState<ImageDimensions | null>(null);
  const [factor, setFactor] = useState<UpscaleFactor>(2);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<UpscaleProgress | null>(null);
  const [resultDataUrl, setResultDataUrl] = useState<string | null>(null);
  const [outputDims, setOutputDims] = useState<ImageDimensions | null>(null);
  const [error, setError] = useState<string | undefined>();

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    };
  }, [sourceUrl]);

  async function handleSelectFile(file: File) {
    setError(undefined);
    setResultDataUrl(null);
    setOutputDims(null);

    try {
      const dims = await readImageDimensions(file);
      if (
        dims.width > MAX_UPSCALE_INPUT_DIMENSION ||
        dims.height > MAX_UPSCALE_INPUT_DIMENSION
      ) {
        setError(
          isId
            ? `Ukuran gambar (${dims.width}×${dims.height} px) melebihi batas aman input 2048×2048 px.`
            : `Image dimensions (${dims.width}×${dims.height} px) exceed the 2048×2048 px safe input limit.`,
        );
        return;
      }

      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setSourceFile(file);
      setSourceUrl(URL.createObjectURL(file));
      setInputDims(dims);

      if (!isFactorAllowedForInput(dims, factor)) {
        setFactor(2);
      }
    } catch {
      setError(
        isId
          ? 'Gagal membaca ukuran gambar. Pastikan file gambar tidak rusak.'
          : 'Could not read image dimensions. Please choose a valid photo.',
      );
    }
  }

  async function handleUpscale() {
    if (!sourceFile || !inputDims) return;

    setError(undefined);
    setResultDataUrl(null);
    setOutputDims(null);

    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgress({ stage: 'loading', percent: 5 });

    try {
      const result = await runImageUpscale({
        file: sourceFile,
        factor,
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
      });
      setResultDataUrl(result.dataUrl);
      setOutputDims(result.outputDimensions);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(isId ? 'Proses perbesar gambar dibatalkan.' : 'Image upscaling was canceled.');
      } else if (err instanceof Error && err.message === 'OUTPUT_EXCEEDS_4K') {
        setError(
          isId
            ? 'Hasil pembesaran 4x melebihi batas aman 4096×4096 px. Gunakan mode 2x.'
            : '4x output would exceed the 4096×4096 px safe limit. Please use 2x mode.',
        );
      } else {
        setError(
          isId
            ? 'Gagal memperbesar gambar. Coba gambar dengan resolusi sedikit lebih kecil.'
            : 'Could not upscale the image. Try a slightly smaller input image.',
        );
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  }

  async function handleDownload(format: 'image/png' | 'image/jpeg') {
    if (!resultDataUrl) return;
    const blob = await exportDataUrlAsBlob(resultDataUrl, format);
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const baseName =
      sourceFile?.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 48) ||
      'karyakutools-hd';
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${baseName}-${factor}x.${ext}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1500);
  }

  const canUse4x = inputDims ? isFactorAllowedForInput(inputDims, 4) : true;
  const targetDims = inputDims ? computeTargetDimensions(inputDims, factor) : null;

  const progressLabel =
    progress?.stage === 'loading'
      ? isId
        ? 'Menyiapkan alat penajam gambar di perangkat Anda...'
        : 'Preparing image enhancer on your device...'
      : isId
        ? `Sedang mempertajam & memperbesar gambar ${factor}x...`
        : `Enhancing & upscaling image ${factor}x...`;

  return (
    <ToolPageShell tool={UPSCALE_TOOL}>
      <Card
        padding="md"
        style={{ backgroundColor: UPSCALE_TOOL.theme.cardBg }}
        className="space-y-4"
      >
        <FileDropzone
          title={isId ? 'Pilih gambar yang ingin diperbesar' : 'Choose an image to upscale'}
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          maxSizeBytes={MAX_UPSCALE_INPUT_BYTES}
          subtitle={
            isId
              ? 'Mendukung JPG, PNG, WebP (maks 2048×2048 px, hasil hingga 4K 4096×4096 px).'
              : 'Supports JPG, PNG, WebP (max 2048×2048 px input, up to 4K 4096×4096 px output).'
          }
          buttonLabel={isId ? 'Pilih Gambar' : 'Choose Image'}
          disabled={processing}
          onFileSelect={(f) => void handleSelectFile(f)}
        />

        {inputDims && targetDims && (
          <div className="p-3.5 rounded-[12px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-2.5">
            <div className="space-y-0.5">
              <p className="text-[0.875rem] font-bold text-[var(--text-primary)] m-0">
                {sourceFile?.name}
              </p>
              <p className="font-mono-data text-[0.8125rem] text-[var(--text-secondary)] m-0">
                {inputDims.width}×{inputDims.height} px → {targetDims.width}×{targetDims.height} px
              </p>
            </div>
            <Badge variant="info">{factor}x HD</Badge>
          </div>
        )}

        {/* Scale selector */}
        <div className="space-y-2">
          <span className="text-[0.875rem] font-bold text-[var(--text-primary)] block">
            {isId ? 'Tingkat pembesaran' : 'Upscale factor'}
          </span>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant={factor === 2 ? 'primary' : 'outline'}
              size="sm"
              disabled={processing}
              onClick={() => setFactor(2)}
              className="w-full sm:w-auto"
            >
              {isId ? '2x (HD Cepat)' : '2x (Fast HD)'}
            </Button>

            <Button
              variant={factor === 4 ? 'primary' : 'outline'}
              size="sm"
              disabled={processing || !canUse4x}
              onClick={() => setFactor(4)}
              className="w-full sm:w-auto"
            >
              {isId ? '4x (Ultra HD / 4K)' : '4x (Ultra HD / 4K)'}
            </Button>
          </div>
          {!canUse4x && inputDims && (
            <p className="text-[0.8125rem] text-[var(--text-muted)] m-0">
              {isId
                ? 'Mode 4x otomatis dinonaktifkan karena hasil melebihi batas aman 4096×4096 px.'
                : '4x mode is disabled for this image because the output would exceed 4096×4096 px.'}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button
            variant="primary"
            size="sm"
            leftIcon="bx-expand-alt"
            disabled={!sourceFile || processing}
            loading={processing}
            loadingText={isId ? 'Memperbesar...' : 'Upscaling...'}
            style={{ backgroundColor: UPSCALE_TOOL.theme.buttonBg }}
            onClick={() => void handleUpscale()}
            className="w-full sm:w-auto"
          >
            {isId ? `Perbesar ${factor}x Sekarang` : `Upscale ${factor}x Now`}
          </Button>
        </div>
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

      {sourceUrl && resultDataUrl && outputDims && inputDims && !processing && (
        <Card variant="ceramic" padding="md" className="space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0">
              {isId ? 'Perbandingan Hasil' : 'Result Comparison'}
            </h2>
            <Badge variant="success">
              {inputDims.width}×{inputDims.height} → {outputDims.width}×{outputDims.height} px
            </Badge>
          </div>

          <BeforeAfterSlider
            beforeSrc={sourceUrl}
            afterSrc={resultDataUrl}
            beforeLabel={isId ? 'Asli' : 'Original'}
            afterLabel={`${factor}x HD`}
          />

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="success"
              size="sm"
              leftIcon="bx-download"
              onClick={() => void handleDownload('image/png')}
              className="w-full sm:w-auto"
            >
              {isId ? 'Unduh PNG Tajam' : 'Download Sharp PNG'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-image"
              onClick={() => void handleDownload('image/jpeg')}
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
