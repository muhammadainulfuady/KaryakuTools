export type ToolPrivacyMode = 'browser' | 'server' | 'public';

export interface ToolCatalogItem {
  id: string;
  name: string;
  shortName: string;
  path: string;
  icon: string;
  description: string;
  privacyMode: ToolPrivacyMode;
  group: 'browser' | 'server';
  targetPhase: string;
}

export const TOOLS_CATALOG: readonly ToolCatalogItem[] = [
  {
    id: 'remove-bg',
    name: 'Hapus Background Foto',
    shortName: 'Remove BG',
    path: '/tools/remove-bg',
    icon: 'bx-cut',
    description:
      'Hapus latar belakang foto otomatis di browser dan ganti warna latar pas foto.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F08',
  },
  {
    id: 'video-to-mp3',
    name: 'Video ke MP3',
    shortName: 'Video ke MP3',
    path: '/tools/video-to-mp3',
    icon: 'bx-music',
    description:
      'Ekstrak audio MP3 dari file video lokal tanpa mengunggah file ke server.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F07',
  },
  {
    id: 'upscale',
    name: 'Perbesar Gambar HD/4K',
    shortName: 'Upscale HD/4K',
    path: '/tools/upscale',
    icon: 'bx-expand-alt',
    description:
      'Tingkatkan resolusi gambar 2x atau 4x secara lokal hingga batas aman 4K.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F09',
  },
  {
    id: 'qr-code',
    name: 'Teks ke QR Code',
    shortName: 'QR Code',
    path: '/tools/qr-code',
    icon: 'bx-qr',
    description:
      'Buat QR Code real-time dengan warna kustom, cek kontras, dan ekspor PNG atau SVG.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F05',
  },
  {
    id: 'password',
    name: 'Generator Password',
    shortName: 'Password',
    path: '/tools/password',
    icon: 'bx-key',
    description:
      'Buat password acak kriptografis di browser dengan perhitungan entropi bit.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F05',
  },
  {
    id: 'short-url',
    name: 'Short URL Custom',
    shortName: 'Short URL',
    path: '/tools/short-url',
    icon: 'bx-link',
    description:
      'Perpendek tautan dengan custom alias bebas batas tanpa login dan tanpa pelacakan klik.',
    privacyMode: 'public',
    group: 'server',
    targetPhase: 'F04',
  },
  {
    id: 'tiktok',
    name: 'Downloader TikTok',
    shortName: 'TikTok',
    path: '/tools/tiktok',
    icon: 'bxl-tiktok',
    description:
      'Unduh video TikTok HD atau SD tanpa watermark dan ekstrak audio MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
  {
    id: 'youtube',
    name: 'Downloader YouTube',
    shortName: 'YouTube',
    path: '/tools/youtube',
    icon: 'bxl-youtube',
    description:
      'Unduh video YouTube multi-resolusi MP4 dari 144p hingga resolusi tertinggi dan MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
  {
    id: 'capcut',
    name: 'Downloader CapCut',
    shortName: 'CapCut',
    path: '/tools/capcut',
    icon: 'bx-movie-play',
    description:
      'Unduh video template CapCut HD atau SD tanpa watermark serta audio MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
] as const;

export const BROWSER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'browser');
export const SERVER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'server');
