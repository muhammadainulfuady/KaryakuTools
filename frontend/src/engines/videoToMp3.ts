export const MAX_VIDEO_TO_MP3_BYTES = 200 * 1024 * 1024; // 200 MB (AGENTS.md §2 #10)

export type Mp3Bitrate = '128k' | '192k' | '320k';

export interface VideoToMp3Progress {
  stage: 'loading-engine' | 'converting';
  percent: number;
}

export interface VideoToMp3Result {
  blob: Blob;
  filename: string;
}

const FFMPEG_CORE_CDN = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

function buildSafeOutputName(inputName: string): string {
  const withoutExt = inputName.replace(/\.[^.]+$/, '');
  const sanitized = withoutExt
    .replace(/[^a-zA-Z0-9 _-]+/g, '')
    .trim()
    .slice(0, 64);
  return `${sanitized || 'karyakutools-audio'}.mp3`;
}

export async function convertVideoFileToMp3(params: {
  file: File;
  bitrate: Mp3Bitrate;
  signal?: AbortSignal;
  onProgress?: (progress: VideoToMp3Progress) => void;
}): Promise<VideoToMp3Result> {
  const { file, bitrate, signal, onProgress } = params;

  if (file.size > MAX_VIDEO_TO_MP3_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  let maxPercent = 5;
  const emitProgress = (stage: VideoToMp3Progress['stage'], rawPercent: number) => {
    const clamped = Math.max(5, Math.min(100, Math.round(rawPercent)));
    maxPercent = Math.max(maxPercent, clamped);
    onProgress?.({ stage, percent: maxPercent });
  };

  emitProgress('loading-engine', 5);

  const [{ FFmpeg }, { fetchFile, toBlobURL }] = await Promise.all([
    import('@ffmpeg/ffmpeg'),
    import('@ffmpeg/util'),
  ]);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  emitProgress('loading-engine', 12);
  const ffmpeg = new FFmpeg();
  const handleAbort = () => {
    try {
      ffmpeg.terminate();
    } catch {
      // Abaikan jika proses sudah selesai
    }
  };
  signal?.addEventListener('abort', handleAbort, { once: true });

  ffmpeg.on('progress', ({ progress }) => {
    const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    emitProgress('converting', 25 + safeProgress * 74);
  });

  try {
    const [coreURL, wasmURL] = await Promise.all([
      toBlobURL(`${FFMPEG_CORE_CDN}/ffmpeg-core.js`, 'text/javascript'),
      toBlobURL(`${FFMPEG_CORE_CDN}/ffmpeg-core.wasm`, 'application/wasm'),
    ]);

    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    emitProgress('loading-engine', 20);
    await ffmpeg.load({ coreURL, wasmURL });
    emitProgress('converting', 25);

    const extMatch = file.name.match(/\.([a-zA-Z0-9]{1,6})$/);
    const inputExt = extMatch ? extMatch[1]!.toLowerCase() : 'mp4';
    const inputVirtual = `input.${inputExt}`;
    const outputVirtual = 'output.mp3';

    await ffmpeg.writeFile(inputVirtual, await fetchFile(file));
    await ffmpeg.exec([
      '-i',
      inputVirtual,
      '-vn',
      '-acodec',
      'libmp3lame',
      '-b:a',
      bitrate,
      outputVirtual,
    ]);

    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const data = await ffmpeg.readFile(outputVirtual);
    const bytes = data instanceof Uint8Array ? new Uint8Array(data) : new TextEncoder().encode(data);
    const blob = new Blob([bytes.buffer], { type: 'audio/mpeg' });

    try {
      await ffmpeg.deleteFile(inputVirtual);
      await ffmpeg.deleteFile(outputVirtual);
    } catch {
      // Abaikan jika sudah bersih
    }

    emitProgress('converting', 100);
    return {
      blob,
      filename: buildSafeOutputName(file.name),
    };
  } finally {
    signal?.removeEventListener('abort', handleAbort);
    try {
      ffmpeg.terminate();
    } catch {
      // Abaikan
    }
  }
}
