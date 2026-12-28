export const MAX_REMOVE_BG_BYTES = 15 * 1024 * 1024; // 15 MB (AGENTS.md §2 #10)
export const MAX_REMOVE_BG_DIMENSION = 4096; // Auto-downscale jika > 4096px

export interface RemoveBgProgress {
  stage: 'preparing' | 'processing';
  percent: number;
}

export interface RemoveBgOutput {
  transparentBlob: Blob;
  width: number;
  height: number;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
    img.src = src;
  });
}

/**
 * Mengecilkan dimensi gambar secara otomatis jika sisi terpanjang melebihi 4096px
 * untuk mencegah kehabisan memori browser (AGENTS.md §2 #10).
 */
async function ensureSafeImageBlob(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(srcUrl);
    const { naturalWidth: w, naturalHeight: h } = img;
    const maxSide = Math.max(w, h);
    if (maxSide <= MAX_REMOVE_BG_DIMENSION) {
      return { blob: file, width: w, height: h };
    }

    const scale = MAX_REMOVE_BG_DIMENSION / maxSide;
    const targetW = Math.round(w * scale);
    const targetH = Math.round(h * scale);
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { blob: file, width: w, height: h };

    ctx.drawImage(img, 0, 0, targetW, targetH);
    const resized = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('CANVAS_EXPORT_FAILED'))),
        'image/png',
      );
    });
    return { blob: resized, width: targetW, height: targetH };
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}

export async function runRemoveBackground(params: {
  file: File;
  signal?: AbortSignal;
  onProgress?: (progress: RemoveBgProgress) => void;
}): Promise<RemoveBgOutput> {
  const { file, signal, onProgress } = params;

  if (file.size > MAX_REMOVE_BG_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  onProgress?.({ stage: 'preparing', percent: 5 });
  const safeInput = await ensureSafeImageBlob(file);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const { removeBackground } = await import('@imgly/background-removal');

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const transparentBlob = await removeBackground(safeInput.blob, {
    model: 'isnet_quint8',
    progress: (key, current, total) => {
      if (signal?.aborted) return;
      const ratio = total > 0 ? Math.min(1, current / total) : 0;
      const isDownloading = key.toLowerCase().includes('fetch');
      onProgress?.({
        stage: isDownloading ? 'preparing' : 'processing',
        percent: Math.max(5, Math.min(99, Math.round(ratio * 100))),
      });
    },
  });

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  onProgress?.({ stage: 'processing', percent: 100 });
  return {
    transparentBlob,
    width: safeInput.width,
    height: safeInput.height,
  };
}

/**
 * Menggabungkan gambar transparan hasil hapus latar dengan warna latar solid (pas foto merah/biru/putih/custom).
 */
export async function compositeSolidBackground(
  transparentBlob: Blob,
  backgroundColor: string,
  format: 'image/png' | 'image/jpeg' = 'image/jpeg',
): Promise<Blob> {
  const url = URL.createObjectURL(transparentBlob);
  try {
    const img = await loadImageElement(url);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('CANVAS_EXPORT_FAILED'))),
        format,
        0.95,
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
