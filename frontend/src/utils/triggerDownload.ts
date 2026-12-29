/**
 * Helper lintas-browser untuk memicu unduhan file langsung ke perangkat pengguna.
 * Memasang elemen <a> ke document.body sebelum .click() agar konsisten di Chrome,
 * Edge, Safari, dan Firefox.
 */

const BLOB_REVOKE_DELAY_MS = 10_000;

export function triggerBrowserDownload(href: string, filename?: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename ?? '';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';

  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  triggerBrowserDownload(objectUrl, filename);
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, BLOB_REVOKE_DELAY_MS);
}

/**
 * Mengekstrak nama file dari header HTTP `Content-Disposition`
 * (mendukung format `filename*=UTF-8''...` maupun `filename="..."`).
 */
export function extractFilenameFromContentDisposition(
  headerValue: string | null,
): string | null {
  if (!headerValue) return null;

  const utf8Match = /filename\*\s*=\s*(?:UTF-8''|utf-8'')([^;]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      const decoded = decodeURIComponent(utf8Match[1].trim().replace(/^"|"$/g, ''));
      if (decoded) return decoded;
    } catch {
      // Lanjutkan ke fallback filename ASCII
    }
  }

  const quotedMatch = /filename\s*=\s*"([^"]+)"/i.exec(headerValue);
  if (quotedMatch?.[1]?.trim()) {
    return quotedMatch[1].trim();
  }

  const plainMatch = /filename\s*=\s*([^;\s]+)/i.exec(headerValue);
  if (plainMatch?.[1]?.trim()) {
    return plainMatch[1].trim();
  }

  return null;
}

export function sanitizeFallbackFilename(rawTitle: string, ext: string): string {
  const cleaned = rawTitle
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 _-]+/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 64);

  const safeExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'bin';
  return `${cleaned || 'karyakutools-media'}.${safeExt}`;
}
