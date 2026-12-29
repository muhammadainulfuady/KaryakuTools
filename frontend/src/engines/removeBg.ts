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

/**
 * Menghilangkan halo / garis tipis sisa warna latar lama (color fringing) pada
 * piksel tepi subjek hasil segmentasi dengan menyalin warna foreground murni
 * dari bagian dalam subjek sambil mempertahankan anti-aliasing tepi yang halus.
 */
export function defringeRgbaBuffer(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8ClampedArray {
  const total = width * height;
  if (total === 0) return data;

  const src = new Uint8ClampedArray(data);
  // 0 = transparan, 1 = tepi semi-transparan, 2 = tepi opaque luar (1-2px), 3 = foreground murni
  const kind = new Uint8Array(total);
  let minFgX = width;
  let maxFgX = -1;
  let minFgY = height;
  let maxFgY = -1;

  for (let y = 0; y < height; y += 1) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x += 1) {
      const i = rowOffset + x;
      const a = src[i * 4 + 3] ?? 0;
      if (a <= 18) {
        data[i * 4 + 3] = 0;
        kind[i] = 0;
      } else {
        if (x < minFgX) minFgX = x;
        if (x > maxFgX) maxFgX = x;
        if (y < minFgY) minFgY = y;
        if (y > maxFgY) maxFgY = y;
        kind[i] = a < 245 ? 1 : 2;
      }
    }
  }

  if (maxFgX < minFgX || maxFgY < minFgY) {
    return data;
  }

  // Klasifikasi piksel foreground murni (kind = 3) hanya di dalam bounding-box subjek
  const rimOffsets: ReadonlyArray<readonly [number, number]> = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
    [-2, 0], [2, 0], [0, -2], [0, 2],
  ];

  for (let y = minFgY; y <= maxFgY; y += 1) {
    const rowOffset = y * width;
    for (let x = minFgX; x <= maxFgX; x += 1) {
      const idx = rowOffset + x;
      if (kind[idx] !== 2) continue;

      let pureInterior = true;
      for (let k = 0; k < rimOffsets.length; k += 1) {
        const pair = rimOffsets[k]!;
        const nx = x + pair[0];
        const ny = y + pair[1];
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const na = src[(ny * width + nx) * 4 + 3] ?? 0;
        if (na < 200) {
          pureInterior = false;
          break;
        }
      }
      if (pureInterior) {
        kind[idx] = 3;
      }
    }
  }

  // Dekontaminasi warna hanya pada piksel tepi (kind 1 & 2) di dalam bounding-box subjek
  const SEARCH_RADIUS = 4;
  for (let y = minFgY; y <= maxFgY; y += 1) {
    const rowOffset = y * width;
    for (let x = minFgX; x <= maxFgX; x += 1) {
      const idx = rowOffset + x;
      const pixelKind = kind[idx];
      if (pixelKind !== 1 && pixelKind !== 2) continue;

      let wSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      const minY = Math.max(0, y - SEARCH_RADIUS);
      const maxY = Math.min(height - 1, y + SEARCH_RADIUS);
      const minX = Math.max(0, x - SEARCH_RADIUS);
      const maxX = Math.min(width - 1, x + SEARCH_RADIUS);

      for (let ny = minY; ny <= maxY; ny += 1) {
        const dy = ny - y;
        const dy2 = dy * dy;
        const nRow = ny * width;
        for (let nx = minX; nx <= maxX; nx += 1) {
          const nIdx = nRow + nx;
          if (kind[nIdx] !== 3) continue;
          const dx = nx - x;
          const dist2 = dx * dx + dy2;
          if (dist2 === 0) continue;
          const w = 1 / dist2;
          const p = nIdx * 4;
          wSum += w;
          rSum += (src[p] ?? 0) * w;
          gSum += (src[p + 1] ?? 0) * w;
          bSum += (src[p + 2] ?? 0) * w;
        }
      }

      const p = idx * 4;
      const r = src[p] ?? 0;
      const g = src[p + 1] ?? 0;
      const b = src[p + 2] ?? 0;
      const a = src[p + 3] ?? 0;

      if (pixelKind === 1) {
        const tightenedAlpha = Math.max(0, Math.round(((a - 18) / (255 - 18)) * 255));
        data[p + 3] = tightenedAlpha;
        if (wSum > 0 && tightenedAlpha > 0) {
          const fgR = rSum / wSum;
          const fgG = gSum / wSum;
          const fgB = bSum / wSum;
          const blend = 0.92;
          data[p] = Math.round(r + (fgR - r) * blend);
          data[p + 1] = Math.round(g + (fgG - g) * blend);
          data[p + 2] = Math.round(b + (fgB - b) * blend);
        }
      } else if (wSum > 0) {
        const fgR = rSum / wSum;
        const fgG = gSum / wSum;
        const fgB = bSum / wSum;
        const diff = Math.abs(r - fgR) + Math.abs(g - fgG) + Math.abs(b - fgB);
        if (diff > 20) {
          const spillStrength = Math.min(1, (diff - 20) / 85);
          const blend = 0.85 * spillStrength;
          data[p] = Math.round(r + (fgR - r) * blend);
          data[p + 1] = Math.round(g + (fgG - g) * blend);
          data[p + 2] = Math.round(b + (fgB - b) * blend);
        }
      }
    }
  }

  return data;
}

async function defringeTransparentBlob(rawBlob: Blob): Promise<Blob> {
  const url = URL.createObjectURL(rawBlob);
  try {
    const img = await loadImageElement(url);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawBlob;

    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    defringeRgbaBuffer(imageData.data, canvas.width, canvas.height);
    ctx.putImageData(imageData, 0, 0);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob ?? rawBlob), 'image/png');
    });
  } catch {
    return rawBlob;
  } finally {
    URL.revokeObjectURL(url);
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

  let maxPercent = 5;
  const emitProgress = (stage: RemoveBgProgress['stage'], rawPercent: number) => {
    const clamped = Math.max(5, Math.min(100, Math.round(rawPercent)));
    maxPercent = Math.max(maxPercent, clamped);
    onProgress?.({ stage, percent: maxPercent });
  };

  emitProgress('preparing', 5);
  const safeInput = await ensureSafeImageBlob(file);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  emitProgress('preparing', 10);
  const { removeBackground } = await import('@imgly/background-removal');

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Pisahkan rentang progres agar monotonik (tidak pernah loncat mundur dari 95% ke 5%):
  // - Tahap fetch/unduh aset model: 10% -> 55% (agregasi lintas semua key fetch)
  // - Tahap inferensi AI (compute): 55% -> 94%
  // - Tahap defringing tepi: 96% -> 100%
  const fetchProgressByKey = new Map<string, { current: number; total: number }>();

  const rawTransparentBlob = await removeBackground(safeInput.blob, {
    model: 'isnet_quint8',
    progress: (key, current, total) => {
      if (signal?.aborted) return;
      const safeCurrent = Number.isFinite(current) && current > 0 ? current : 0;
      const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
      const isDownloading = key.toLowerCase().includes('fetch');

      if (isDownloading) {
        fetchProgressByKey.set(key, {
          current: safeTotal > 0 ? Math.min(safeCurrent, safeTotal) : safeCurrent,
          total: safeTotal,
        });
        let sumCurrent = 0;
        let sumTotal = 0;
        for (const item of fetchProgressByKey.values()) {
          sumCurrent += item.current;
          sumTotal += item.total;
        }
        const fetchRatio = sumTotal > 0 ? Math.min(1, sumCurrent / sumTotal) : 0;
        emitProgress('preparing', 10 + fetchRatio * 45);
        return;
      }

      const computeRatio = safeTotal > 0 ? Math.min(1, safeCurrent / safeTotal) : 0;
      emitProgress('processing', 55 + computeRatio * 39);
    },
  });

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  emitProgress('processing', 96);
  const transparentBlob = await defringeTransparentBlob(rawTransparentBlob);

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  emitProgress('processing', 100);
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
