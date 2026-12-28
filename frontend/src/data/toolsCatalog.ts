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
    shortName: 'Hapus Background',
    path: '/tools/remove-bg',
    icon: 'bx-cut',
    description:
      'Hapus latar belakang foto otomatis di perangkat Anda dan ganti warna latar sesuai kebutuhan.',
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
      'Ambil suara MP3 dari file video langsung di perangkat tanpa mengunggah file Anda.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F07',
  },
  {
    id: 'upscale',
    name: 'Perbesar Gambar HD/4K',
    shortName: 'Perbesar Gambar',
    path: '/tools/upscale',
    icon: 'bx-expand-alt',
    description:
      'Tingkatkan ketajaman dan ukuran foto hingga 4x langsung di perangkat Anda.',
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
      'Buat QR Code instan dari teks atau tautan dengan pilihan warna dan unduh PNG atau SVG.',
    privacyMode: 'browser',
    group: 'browser',
    targetPhase: 'F05',
  },
  {
    id: 'password',
    name: 'Generator Kata Sandi',
    shortName: 'Kata Sandi',
    path: '/tools/password',
    icon: 'bx-key',
    description:
      'Buat kata sandi acak yang kuat langsung di perangkat Anda tanpa tersimpan di mana pun.',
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
      'Perpendek tautan panjang dengan nama sendiri tanpa daftar akun dan tanpa pelacakan.',
    privacyMode: 'public',
    group: 'server',
    targetPhase: 'F04',
  },
  {
    id: 'tiktok',
    name: 'Unduh Video TikTok',
    shortName: 'TikTok',
    path: '/tools/tiktok',
    icon: 'bxl-tiktok',
    description:
      'Simpan video TikTok jernih tanpa tanda air atau ambil audionya dalam format MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
  {
    id: 'youtube',
    name: 'Unduh Video YouTube',
    shortName: 'YouTube',
    path: '/tools/youtube',
    icon: 'bxl-youtube',
    description:
      'Simpan video YouTube berbagai kualitas dari 144p hingga 4K serta format audio MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
  {
    id: 'capcut',
    name: 'Unduh Video CapCut',
    shortName: 'CapCut',
    path: '/tools/capcut',
    icon: 'bx-movie-play',
    description:
      'Simpan video CapCut jernih tanpa tanda air atau ubah menjadi audio MP3.',
    privacyMode: 'server',
    group: 'server',
    targetPhase: 'F06',
  },
] as const;

export const BROWSER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'browser');
export const SERVER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'server');
