export type ToolPrivacyMode = 'browser' | 'server' | 'public';
export type ToolCategory = 'downloader' | 'converter';

export interface ToolThemeColors {
  /** Warna latar belakang kotak ikon (kontras >= 4.5:1 dengan ikon putih) */
  iconBg: string;
  /** Warna latar kartu tipis di mode terang */
  cardLightBg: string;
  /** Warna latar kartu di mode gelap */
  cardDarkBg: string;
  /** Warna tombol utama per alat (terverifikasi >= 4.5:1 dengan teks putih) */
  buttonBg: string;
  buttonHoverBg: string;
}

export interface ToolCatalogItem {
  id: string;
  name: string;
  shortName: string;
  path: string;
  legacyPath: string;
  icon: string;
  description: string;
  detailSteps: readonly string[];
  privacyMode: ToolPrivacyMode;
  category: ToolCategory;
  group: 'browser' | 'server';
  targetPhase: string;
  theme: ToolThemeColors;
}

export const TOOLS_CATALOG: readonly ToolCatalogItem[] = [
  {
    id: 'youtube',
    name: 'Unduh Video YouTube',
    shortName: 'YouTube',
    path: '/youtube',
    legacyPath: '/tools/youtube',
    icon: 'bxl-youtube',
    description:
      'Simpan video YouTube berbagai kualitas dari 144p hingga 4K atau ubah langsung menjadi audio MP3.',
    detailSteps: [
      'Salin tautan video YouTube yang ingin Anda simpan.',
      'Tempel tautan pada kolom input lalu pilih kualitas MP4 atau MP3.',
      'Klik Unduh dan file langsung tersimpan ke perangkat Anda.',
    ],
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#FFFFFF',
      cardLightBg: '#FFF1F2',
      cardDarkBg: '#2D1518',
      buttonBg: '#DC2626',
      buttonHoverBg: '#B91C1C',
    },
  },
  {
    id: 'tiktok',
    name: 'Unduh Video TikTok',
    shortName: 'TikTok',
    path: '/tiktok',
    legacyPath: '/tools/tiktok',
    icon: 'bxl-tiktok',
    description:
      'Simpan video TikTok jernih tanpa tanda air (HD/SD) atau ambil suaranya dalam format MP3.',
    detailSteps: [
      'Buka video TikTok lalu salin tautannya.',
      'Tempel tautan di sini untuk melihat pilihan video tanpa tanda air atau MP3.',
      'Klik Unduh tanpa perlu masuk akun atau memasang aplikasi tambahan.',
    ],
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#111827',
      cardLightBg: '#F1F5F9',
      cardDarkBg: '#1B2230',
      buttonBg: '#111827',
      buttonHoverBg: '#1F2937',
    },
  },
  {
    id: 'capcut',
    name: 'Unduh Video CapCut',
    shortName: 'CapCut',
    path: '/capcut',
    legacyPath: '/tools/capcut',
    icon: 'bx-movie-play',
    description:
      'Simpan video template CapCut jernih tanpa tanda air atau ekstrak suaranya menjadi MP3.',
    detailSteps: [
      'Salin tautan template atau video dari aplikasi CapCut.',
      'Tempel pada kolom yang tersedia dan pilih format HD, SD, atau MP3.',
      'Klik Unduh untuk menyimpan langsung ke galeri perangkat Anda.',
    ],
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#18181B',
      cardLightBg: '#F4F4F5',
      cardDarkBg: '#202026',
      buttonBg: '#27272A',
      buttonHoverBg: '#3F3F46',
    },
  },
  {
    id: 'short-url',
    name: 'Short URL Custom',
    shortName: 'Short URL',
    path: '/short-url',
    legacyPath: '/tools/short-url',
    icon: 'bx-link',
    description:
      'Perpendek tautan panjang dengan nama pilihan sendiri, gratis tanpa batas dan tanpa daftar akun.',
    detailSteps: [
      'Tempel tautan panjang yang ingin Anda rapikan.',
      'Opsional: ketik nama pendek pilihan Anda sendiri (atau biarkan acak).',
      'Klik Perpendek Tautan lalu salin atau ubah langsung menjadi QR Code.',
    ],
    privacyMode: 'public',
    category: 'converter',
    group: 'server',
    targetPhase: 'F04',
    theme: {
      iconBg: '#2563EB',
      cardLightBg: '#EFF6FF',
      cardDarkBg: '#162440',
      buttonBg: '#2563EB',
      buttonHoverBg: '#1D4ED8',
    },
  },
  {
    id: 'remove-bg',
    name: 'Hapus Background Foto',
    shortName: 'Hapus Background',
    path: '/remove-bg',
    legacyPath: '/tools/remove-bg',
    icon: 'bx-cut',
    description:
      'Hapus latar belakang foto otomatis di perangkat Anda dan ganti warna latar pas foto seketika.',
    detailSteps: [
      'Pilih foto JPG, PNG, atau WebP langsung dari perangkat Anda.',
      'Tunggu pemrosesan lokal selesai lalu cek hasil dengan geser Sebelum/Sesudah.',
      'Unduh transparan (PNG) atau pilih warna latar merah, biru, maupun putih.',
    ],
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F08',
    theme: {
      iconBg: '#0F766E',
      cardLightBg: '#F0FDFA',
      cardDarkBg: '#112B2B',
      buttonBg: '#0F766E',
      buttonHoverBg: '#115E59',
    },
  },
  {
    id: 'video-to-mp3',
    name: 'Video ke MP3',
    shortName: 'Video ke MP3',
    path: '/video-to-mp3',
    legacyPath: '/tools/video-to-mp3',
    icon: 'bx-music',
    description:
      'Ambil suara MP3 dari file video lokal langsung di perangkat Anda tanpa mengunggah file.',
    detailSteps: [
      'Pilih file video (MP4, MOV, WebM, atau MKV) dari perangkat Anda.',
      'Tentukan kualitas suara yang diinginkan (128, 192, atau 320 kbps).',
      'Dengarkan pratinjau audio lalu unduh file MP3 hasil konversi.',
    ],
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F07',
    theme: {
      iconBg: '#C2410C',
      cardLightBg: '#FFF7ED',
      cardDarkBg: '#2E1E14',
      buttonBg: '#C2410C',
      buttonHoverBg: '#9A3412',
    },
  },
  {
    id: 'upscale',
    name: 'Perbesar Gambar HD/4K',
    shortName: 'Perbesar Gambar',
    path: '/upscale',
    legacyPath: '/tools/upscale',
    icon: 'bx-expand-alt',
    description:
      'Tingkatkan ketajaman dan ukuran foto buram hingga 2x atau 4x langsung di perangkat Anda.',
    detailSteps: [
      'Pilih gambar yang ingin diperbesar dan dipertajam.',
      'Pilih pembesaran 2x (HD) atau 4x (Ultra HD) lalu mulai proses.',
      'Bandingkan ketajaman Sebelum & Sesudah lalu unduh dalam format PNG atau JPG.',
    ],
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F09',
    theme: {
      iconBg: '#6D28D9',
      cardLightBg: '#F5F3FF',
      cardDarkBg: '#22183B',
      buttonBg: '#6D28D9',
      buttonHoverBg: '#5B21B6',
    },
  },
  {
    id: 'qr-code',
    name: 'Teks ke QR Code',
    shortName: 'QR Code',
    path: '/qr-code',
    legacyPath: '/tools/qr-code',
    icon: 'bx-qr',
    description:
      'Buat QR Code instan dari teks atau tautan dengan warna pilihan sendiri dan unduh PNG atau SVG.',
    detailSteps: [
      'Ketik teks atau tempel tautan yang ingin dijadikan QR Code.',
      'Sesuaikan warna titik dan warna latar belakang sesuai selera.',
      'Unduh gambar QR Code siap cetak dalam format PNG atau SVG.',
    ],
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F05',
    theme: {
      iconBg: '#15803D',
      cardLightBg: '#F0FDF4',
      cardDarkBg: '#122B1E',
      buttonBg: '#15803D',
      buttonHoverBg: '#166534',
    },
  },
  {
    id: 'password',
    name: 'Generator Kata Sandi',
    shortName: 'Kata Sandi',
    path: '/password',
    legacyPath: '/tools/password',
    icon: 'bx-key',
    description:
      'Buat kata sandi acak yang kuat dan sulit ditebak langsung di perangkat Anda tanpa tersimpan.',
    detailSteps: [
      'Atur panjang kata sandi dan jenis karakter (huruf besar, angka, simbol).',
      'Periksa indikator kekuatan kata sandi secara langsung.',
      'Klik Salin untuk langsung memakainya di akun Anda.',
    ],
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F05',
    theme: {
      iconBg: '#BE185D',
      cardLightBg: '#FDF2F8',
      cardDarkBg: '#301524',
      buttonBg: '#BE185D',
      buttonHoverBg: '#9D174D',
    },
  },
] as const;

export const DOWNLOADER_TOOLS = TOOLS_CATALOG.filter((t) => t.category === 'downloader');
export const CONVERTER_TOOLS = TOOLS_CATALOG.filter((t) => t.category === 'converter');
export const BROWSER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'browser');
export const SERVER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'server');
