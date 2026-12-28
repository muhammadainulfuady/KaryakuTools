export const MAX_UPSCALE_INPUT_BYTES = 15 * 1024 * 1024;
export const MAX_UPSCALE_INPUT_DIMENSION = 2048; // AGENTS.md §2 #10
export const MAX_UPSCALE_OUTPUT_DIMENSION = 4096; // Batas aman 4K (AGENTS.md §2 #10)

export type UpscaleFactor = 2 | 4;

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface UpscaleProgress {
  stage: 'loading' | 'upscaling';
  percent: number;
}

export interface UpscaleResult {
  dataUrl: string;
  inputDimensions: ImageDimensions;
  outputDimensions: ImageDimensions;
}

export function readImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('IMAGE_LOAD_FAILED'));
    };
    img.src = url;
  });
}

export function computeTargetDimensions(
  input: ImageDimensions,
  factor: UpscaleFactor,
): ImageDimensions {
  const rawW = input.width * factor;
  const rawH = input.height * factor;
  const maxSide = Math.max(rawW, rawH);
  if (maxSide <= MAX_UPSCALE_OUTPUT_DIMENSION) {
    return { width: rawW, height: rawH };
  }
  const ratio = MAX_UPSCALE_OUTPUT_DIMENSION / maxSide;
  return {
    width: Math.round(rawW * ratio),
    height: Math.round(rawH * ratio),
  };
}

export function isFactorAllowedForInput(
  input: ImageDimensions,
  factor: UpscaleFactor,
): boolean {
  if (
    input.width > MAX_UPSCALE_INPUT_DIMENSION ||
    input.height > MAX_UPSCALE_INPUT_DIMENSION
  ) {
    return false;
  }
  return (
    input.width * factor <= MAX_UPSCALE_OUTPUT_DIMENSION &&
    input.height * factor <= MAX_UPSCALE_OUTPUT_DIMENSION
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
    img.src = src;
  });
}

export async function runImageUpscale(params: {
  file: File;
  factor: UpscaleFactor;
  signal?: AbortSignal;
  onProgress?: (progress: UpscaleProgress) => void;
}): Promise<UpscaleResult> {
  const { file, factor, signal, onProgress } = params;

  if (file.size > MAX_UPSCALE_INPUT_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  const inputDimensions = await readImageDimensions(file);
  if (
    inputDimensions.width > MAX_UPSCALE_INPUT_DIMENSION ||
    inputDimensions.height > MAX_UPSCALE_INPUT_DIMENSION
  ) {
    throw new Error('INPUT_TOO_LARGE');
  }
  if (!isFactorAllowedForInput(inputDimensions, factor)) {
    throw new Error('OUTPUT_EXCEEDS_4K');
  }
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  onProgress?.({ stage: 'loading', percent: 5 });

  const [{ default: Upscaler }, { default: defaultModel }] = await Promise.all([
    import('upscaler'),
    import('@upscalerjs/default-model'),
  ]);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const upscaler = new Upscaler({ model: defaultModel });
  const srcUrl = URL.createObjectURL(file);

  try {
    const passes = factor === 4 ? 2 : 1;
    let currentSrc = srcUrl;

    for (let pass = 0; pass < passes; pass += 1) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      const img = await loadImage(currentSrc);
      currentSrc = await upscaler.upscale(img, {
        patchSize: 128,
        padding: 4,
        signal,
        progress: (amount) => {
          const passFraction = (pass + amount) / passes;
          onProgress?.({
            stage: 'upscaling',
            percent: Math.max(5, Math.min(99, Math.round(passFraction * 100))),
          });
        },
      });
    }

    const finalImg = await loadImage(currentSrc);
    onProgress?.({ stage: 'upscaling', percent: 100 });

    return {
      dataUrl: currentSrc,
      inputDimensions,
      outputDimensions: {
        width: finalImg.naturalWidth,
        height: finalImg.naturalHeight,
      },
    };
  } finally {
    URL.revokeObjectURL(srcUrl);
    try {
      await upscaler.dispose();
    } catch {
      // Abaikan
    }
  }
}

export async function exportDataUrlAsBlob(
  dataUrl: string,
  format: 'image/png' | 'image/jpeg',
): Promise<Blob> {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('CANVAS_EXPORT_FAILED'))),
      format,
      0.95,
    );
  });
}
