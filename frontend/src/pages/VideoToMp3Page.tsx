import { useEffect, useRef, useState } from 'react';
import { ToolPageShell } from '../components/tools/ToolPageShell';
import {
  Alert,
  Button,
  Card,
  FileDropzone,
  ProgressBar,
  Select,
} from '../components/ui';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  convertVideoFileToMp3,
  MAX_VIDEO_TO_MP3_BYTES,
  type Mp3Bitrate,
  type VideoToMp3Progress,
} from '../engines/videoToMp3';
import { useLanguage } from '../i18n';
import { triggerBrowserDownload } from '../utils/triggerDownload';

const VIDEO_MP3_TOOL = TOOLS_CATALOG.find((item) => item.id === 'video-to-mp3')!;

function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function VideoToMp3Page() {
  const { language } = useLanguage();
  const isId = language === 'id';

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [bitrate, setBitrate] = useState<Mp3Bitrate>('192k');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<VideoToMp3Progress | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputFilename, setOutputFilename] = useState<string>('audio.mp3');
  const [outputSize, setOutputSize] = useState<number>(0);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [videoPreviewUrl, outputUrl]);

  function clearOutput() {
    if (outputUrl) {
      URL.revokeObjectURL(outputUrl);
      setOutputUrl(null);
    }
    setOutputSize(0);
  }

  function handleSelectFile(file: File) {
    setError(undefined);
    clearOutput();
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setSelectedFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
  }

  async function handleConvert() {
    if (!selectedFile) return;

    setError(undefined);
    clearOutput();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgress({ stage: 'loading-engine', percent: 5 });

    try {
      const result = await convertVideoFileToMp3({
        file: selectedFile,
        bitrate,
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
      });

      const objectUrl = URL.createObjectURL(result.blob);
      setOutputUrl(objectUrl);
      setOutputFilename(result.filename);
      setOutputSize(result.blob.size);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(isId ? 'Konversi dibatalkan.' : 'Conversion was canceled.');
      } else if (err instanceof Error && err.message === 'FILE_TOO_LARGE') {
        setError(
          isId
            ? 'Ukuran video melebihi batas aman 200 MB.'
            : 'Video file exceeds the 200 MB safe limit.',
        );
      } else {
        setError(
          isId
            ? 'Gagal mengubah video ke MP3. Pastikan file video memiliki trek audio dan tidak rusak.'
            : 'Could not convert video to MP3. Make sure the file has an audio track and is not corrupted.',
        );
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  }

  function handleCancel() {
    abortRef.current?.abort();
  }

  const progressLabel =
    progress?.stage === 'loading-engine'
      ? isId
        ? 'Menyiapkan alat pengolah audio di perangkat Anda...'
        : 'Preparing audio converter on your device...'
      : isId
        ? 'Sedang mengambil suara MP3 dari video...'
        : 'Extracting MP3 audio from your video...';

  return (
    <ToolPageShell tool={VIDEO_MP3_TOOL}>
      <Card
        padding="md"
        style={{ backgroundColor: VIDEO_MP3_TOOL.theme.cardBg }}
        className="space-y-4"
      >
        {!selectedFile ? (
          <FileDropzone
            title={isId ? 'Pilih file video dari perangkat Anda' : 'Choose a video file from your device'}
            accept="video/mp4,video/webm,video/quicktime,video/x-matroska,.mp4,.webm,.mov,.mkv"
            maxSizeBytes={MAX_VIDEO_TO_MP3_BYTES}
            subtitle={
              isId
                ? 'Mendukung MP4, MOV, WebM, MKV hingga 200 MB. Video tidak pernah diunggah ke server.'
                : 'Supports MP4, MOV, WebM, MKV up to 200 MB. Your video is never uploaded.'
            }
            buttonLabel={isId ? 'Pilih Video' : 'Choose Video'}
            disabled={processing}
            onFileSelect={handleSelectFile}
          />
        ) : (
          <figure className="m-0 max-w-lg mx-auto rounded-[14px] border-2 border-[var(--ink-border)] bg-[var(--bg-surface)] overflow-hidden">
            <figcaption className="px-3.5 py-2 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)] flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-[0.875rem] font-bold text-[var(--text-primary)] m-0 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-[0.8125rem] text-[var(--text-muted)] m-0 font-mono-data">
                  {formatMegabytes(selectedFile.size)}
                </p>
              </div>
              {!processing && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon="bx-refresh"
                  onClick={() => {
                    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
                    setVideoPreviewUrl(null);
                    setSelectedFile(null);
                    clearOutput();
                    setError(undefined);
                  }}
                  className="shrink-0"
                >
                  {isId ? 'Ganti Video' : 'Change Video'}
                </Button>
              )}
            </figcaption>
            {videoPreviewUrl && (
              <video
                controls
                preload="metadata"
                src={videoPreviewUrl}
                aria-label={isId ? 'Pratinjau video yang dipilih' : 'Selected video preview'}
                className="block w-full max-h-[300px] bg-black"
              />
            )}
          </figure>
        )}

        <div className="max-w-sm">
          <Select
            label={isId ? 'Kualitas suara MP3' : 'MP3 audio quality'}
            value={bitrate}
            disabled={processing}
            onChange={(val) => setBitrate(val as Mp3Bitrate)}
            options={[
              {
                value: '128k',
                label: isId ? '128 kbps (Ukuran hemat)' : '128 kbps (Compact size)',
              },
              {
                value: '192k',
                label: isId ? '192 kbps (Seimbang)' : '192 kbps (Balanced)',
              },
              {
                value: '320k',
                label: isId ? '320 kbps (Suara paling jernih)' : '320 kbps (Highest quality)',
              },
            ]}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button
            variant="primary"
            size="sm"
            leftIcon="bx-music"
            disabled={!selectedFile || processing}
            loading={processing}
            loadingText={isId ? 'Memproses...' : 'Converting...'}
            style={{ backgroundColor: VIDEO_MP3_TOOL.theme.buttonBg }}
            onClick={() => void handleConvert()}
            className="w-full sm:w-auto"
          >
            {isId ? 'Ubah ke MP3' : 'Convert to MP3'}
          </Button>
        </div>
      </Card>

      {processing && progress && (
        <ProgressBar
          stageLabel={progressLabel}
          value={progress.percent}
          onCancel={handleCancel}
          cancelLabel={isId ? 'Batal' : 'Cancel'}
        />
      )}

      {error && (
        <Alert variant="error" title={isId ? 'Perhatian' : 'Notice'}>
          {error}
        </Alert>
      )}

      {outputUrl && !processing && (
        <Card variant="mint" padding="md" className="space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0">
              {isId ? 'Audio MP3 Siap Diunduh' : 'Your MP3 Audio Is Ready'}
            </h2>
            <span className="font-mono-data text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              {formatMegabytes(outputSize)}
            </span>
          </div>

          <audio
            controls
            src={outputUrl}
            className="w-full"
            aria-label={isId ? 'Pratinjau suara MP3 hasil konversi' : 'Converted MP3 audio preview'}
          />

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="success"
              size="sm"
              leftIcon="bx-download"
              onClick={() => triggerBrowserDownload(outputUrl, outputFilename)}
              className="w-full sm:w-auto"
            >
              {isId ? 'Unduh MP3' : 'Download MP3'}
            </Button>
          </div>
        </Card>
      )}
    </ToolPageShell>
  );
}
