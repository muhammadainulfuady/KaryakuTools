export type QrDotStyle = 'square' | 'rounded' | 'dots';
export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export interface QrRenderOptions {
  data: string;
  size: number;
  fgColor: string;
  bgColor: string;
  dotStyle: QrDotStyle;
  margin: number;
  errorCorrectionLevel: QrErrorCorrection;
  includeBrandLogo?: boolean;
}

/**
 * Emblem resmi KaryakuTools (Tactile K + Arrow Spark) dalam bentuk inline SVG Data URI
 * agar 100% client-side tanpa request eksternal & tanpa CORS taint saat ekspor PNG/SVG.
 */
const KARYAKU_QR_LOGO_SVG = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80" fill="none">',
  '<rect x="2" y="2" width="76" height="76" rx="18" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>',
  '<rect x="13" y="13" width="56" height="56" rx="13" fill="#1E293B"/>',
  '<rect x="10" y="10" width="56" height="56" rx="13" fill="#2563EB" stroke="#1E293B" stroke-width="3"/>',
  '<circle cx="55.5" cy="19.5" r="4" fill="#22C55E" stroke="#1E293B" stroke-width="2.2"/>',
  '<path d="M21 23H29.5V39L40 28.5H36.2V23H50.5V37.2H44.8V33.5L38 40.3L50 52.5H41L32.8 44L29.5 47.2V52.5H21V23Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>',
  '</svg>',
].join('');

export const KARYAKU_QR_LOGO_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(KARYAKU_QR_LOGO_SVG)}`;

function parseHexRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  return [r, g, b];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Menghitung rasio kontras WCAG antara warna titik QR dan warna latar belakang.
 * Rasio >= 3.0 direkomendasikan agar kamera ponsel dapat memindai QR dengan cepat.
 */
export function calculateContrastRatio(fgHex: string, bgHex: string): number {
  const fg = parseHexRgb(fgHex);
  const bg = parseHexRgb(bgHex);
  if (!fg || !bg) return 1;

  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export async function createQrInstance(options: QrRenderOptions) {
  const { default: QRCodeStyling } = await import('qr-code-styling');
  const withLogo = Boolean(options.includeBrandLogo);
  // Saat emblem KaryakuTools dipasang di tengah QR, minimal error correction Q agar kamera HP tetap cepat memindai
  const effectiveEcl: QrErrorCorrection =
    withLogo && (options.errorCorrectionLevel === 'L' || options.errorCorrectionLevel === 'M')
      ? 'Q'
      : options.errorCorrectionLevel;

  return new QRCodeStyling({
    width: options.size,
    height: options.size,
    type: 'svg',
    data: options.data || 'https://karyakutools.com',
    margin: options.margin,
    image: withLogo ? KARYAKU_QR_LOGO_DATA_URI : undefined,
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.28,
      margin: 4,
    },
    qrOptions: {
      errorCorrectionLevel: effectiveEcl,
    },
    dotsOptions: {
      color: options.fgColor,
      type: options.dotStyle,
    },
    cornersSquareOptions: {
      color: options.fgColor,
      type: options.dotStyle === 'square' ? 'square' : 'extra-rounded',
    },
    cornersDotOptions: {
      color: options.fgColor,
      type: options.dotStyle === 'square' ? 'square' : 'dot',
    },
    backgroundOptions: {
      color: options.bgColor,
    },
  });
}
