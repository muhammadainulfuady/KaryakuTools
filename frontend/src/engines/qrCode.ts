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
}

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
  return new QRCodeStyling({
    width: options.size,
    height: options.size,
    type: 'svg',
    data: options.data || 'https://karyakutools.com',
    margin: options.margin,
    qrOptions: {
      errorCorrectionLevel: options.errorCorrectionLevel,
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
