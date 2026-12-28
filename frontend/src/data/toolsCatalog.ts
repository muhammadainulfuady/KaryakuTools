import type { Language, LocalizedText } from '../i18n';

export type ToolPrivacyMode = 'browser' | 'server' | 'public';
export type ToolCategory = 'downloader' | 'converter';

export interface ToolThemeColors {
  /** Warna latar belakang kotak ikon */
  iconBg: string;
  /** Warna latar kartu tipis khas masing-masing alat */
  cardBg: string;
  /** Warna tombol utama per alat (terverifikasi >= 4.5:1 dengan teks putih) */
  buttonBg: string;
  buttonHoverBg: string;
}

export interface ToolCatalogItem {
  id: string;
  name: LocalizedText;
  shortName: LocalizedText;
  path: string;
  legacyPath: string;
  icon: string;
  /** Ringkasan singkat 1 kalimat langsung di dalam kartu */
  cardDescription: LocalizedText;
  /** Penjelasan lengkap di halaman detail alat */
  description: LocalizedText;
  detailSteps: Record<Language, readonly string[]>;
  privacyMode: ToolPrivacyMode;
  category: ToolCategory;
  group: 'browser' | 'server';
  targetPhase: string;
  theme: ToolThemeColors;
}

export const TOOLS_CATALOG: readonly ToolCatalogItem[] = [
  {
    id: 'youtube',
    name: {
      en: 'YouTube Video Downloader',
      id: 'Unduh Video YouTube',
    },
    shortName: {
      en: 'YouTube',
      id: 'YouTube',
    },
    path: '/youtube',
    legacyPath: '/tools/youtube',
    icon: 'bxl-youtube',
    cardDescription: {
      en: 'Download YouTube videos in HD/4K MP4 or high-quality MP3 audio.',
      id: 'Unduh video YouTube kualitas HD/4K MP4 atau audio MP3 jernih.',
    },
    description: {
      en: 'Save YouTube videos in multiple resolutions from 144p up to 4K, or convert them directly into clean MP3 audio.',
      id: 'Simpan video YouTube berbagai kualitas dari 144p hingga 4K atau ubah langsung menjadi audio MP3.',
    },
    detailSteps: {
      en: [
        'Copy the link of the YouTube video you want to save.',
        'Paste the link into the input field and choose MP4 quality or MP3 audio.',
        'Click Download and the file saves straight to your device.',
      ],
      id: [
        'Salin tautan video YouTube yang ingin Anda simpan.',
        'Tempel tautan pada kolom input lalu pilih kualitas MP4 atau MP3.',
        'Klik Unduh dan file langsung tersimpan ke perangkat Anda.',
      ],
    },
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#FFFFFF',
      cardBg: '#FFF1F2',
      buttonBg: '#DC2626',
      buttonHoverBg: '#B91C1C',
    },
  },
  {
    id: 'tiktok',
    name: {
      en: 'TikTok Video Downloader',
      id: 'Unduh Video TikTok',
    },
    shortName: {
      en: 'TikTok',
      id: 'TikTok',
    },
    path: '/tiktok',
    legacyPath: '/tools/tiktok',
    icon: 'bxl-tiktok',
    cardDescription: {
      en: 'Download TikTok videos in HD/SD without watermark or save as MP3.',
      id: 'Unduh video TikTok HD/SD tanpa tanda air atau simpan audionya ke MP3.',
    },
    description: {
      en: 'Save crisp TikTok videos in HD or SD without watermarks, or grab the audio track as MP3.',
      id: 'Simpan video TikTok jernih tanpa tanda air (HD/SD) atau ambil suaranya dalam format MP3.',
    },
    detailSteps: {
      en: [
        'Open the TikTok video and copy its share link.',
        'Paste the link here to pick watermark-free HD/SD video or MP3.',
        'Click Download with no login or extra app required.',
      ],
      id: [
        'Buka video TikTok lalu salin tautannya.',
        'Tempel tautan di sini untuk melihat pilihan video tanpa tanda air atau MP3.',
        'Klik Unduh tanpa perlu masuk akun atau memasang aplikasi tambahan.',
      ],
    },
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#111827',
      cardBg: '#F1F5F9',
      buttonBg: '#111827',
      buttonHoverBg: '#1F2937',
    },
  },
  {
    id: 'capcut',
    name: {
      en: 'CapCut Video Downloader',
      id: 'Unduh Video CapCut',
    },
    shortName: {
      en: 'CapCut',
      id: 'CapCut',
    },
    path: '/capcut',
    legacyPath: '/tools/capcut',
    icon: 'bx-movie-play',
    cardDescription: {
      en: 'Save CapCut template videos without watermark in HD/SD or MP3.',
      id: 'Simpan video template CapCut tanpa tanda air dalam HD/SD atau MP3.',
    },
    description: {
      en: 'Download clean CapCut template videos without watermark in HD/SD or extract the audio track as MP3.',
      id: 'Simpan video template CapCut jernih tanpa tanda air atau ekstrak suaranya menjadi MP3.',
    },
    detailSteps: {
      en: [
        'Copy the template or video link from CapCut.',
        'Paste it into the input box and select HD, SD, or MP3 format.',
        'Click Download to save straight to your gallery.',
      ],
      id: [
        'Salin tautan template atau video dari aplikasi CapCut.',
        'Tempel pada kolom yang tersedia dan pilih format HD, SD, atau MP3.',
        'Klik Unduh untuk menyimpan langsung ke galeri perangkat Anda.',
      ],
    },
    privacyMode: 'server',
    category: 'downloader',
    group: 'server',
    targetPhase: 'F06',
    theme: {
      iconBg: '#18181B',
      cardBg: '#F4F4F5',
      buttonBg: '#27272A',
      buttonHoverBg: '#3F3F46',
    },
  },
  {
    id: 'short-url',
    name: {
      en: 'Custom Short URL',
      id: 'Short URL Custom',
    },
    shortName: {
      en: 'Short URL',
      id: 'Short URL',
    },
    path: '/short-url',
    legacyPath: '/tools/short-url',
    icon: 'bx-link',
    cardDescription: {
      en: 'Shorten long links with unlimited custom aliases and no sign-up.',
      id: 'Perpendek tautan panjang dengan nama custom bebas tanpa daftar akun.',
    },
    description: {
      en: 'Shorten long links with your own custom alias, completely free with no account or quota limits.',
      id: 'Perpendek tautan panjang dengan nama pilihan sendiri, gratis tanpa batas dan tanpa daftar akun.',
    },
    detailSteps: {
      en: [
        'Paste the long URL you want to shorten.',
        'Optional: enter your preferred custom alias or leave it blank for a random code.',
        'Click Shorten Link to copy it or turn it straight into a QR Code.',
      ],
      id: [
        'Tempel tautan panjang yang ingin Anda rapikan.',
        'Opsional: ketik nama pendek pilihan Anda sendiri (atau biarkan acak).',
        'Klik Perpendek Tautan lalu salin atau ubah langsung menjadi QR Code.',
      ],
    },
    privacyMode: 'public',
    category: 'converter',
    group: 'server',
    targetPhase: 'F04',
    theme: {
      iconBg: '#2563EB',
      cardBg: '#EFF6FF',
      buttonBg: '#2563EB',
      buttonHoverBg: '#1D4ED8',
    },
  },
  {
    id: 'remove-bg',
    name: {
      en: 'AI Background Remover',
      id: 'Hapus Background Foto',
    },
    shortName: {
      en: 'Remove Background',
      id: 'Hapus Background',
    },
    path: '/remove-bg',
    legacyPath: '/tools/remove-bg',
    icon: 'bx-cut',
    cardDescription: {
      en: 'Erase photo backgrounds automatically on your device and swap solid colors.',
      id: 'Hapus latar belakang foto otomatis di perangkat Anda dan ganti warna latar.',
    },
    description: {
      en: 'Remove image backgrounds automatically right in your browser and replace them with transparent PNG or ID photo colors.',
      id: 'Hapus latar belakang foto otomatis di perangkat Anda dan ganti warna latar pas foto seketika.',
    },
    detailSteps: {
      en: [
        'Pick a JPG, PNG, or WebP photo directly from your device.',
        'Wait for local processing to finish and compare Before/After.',
        'Download as transparent PNG or pick red, blue, or white background.',
      ],
      id: [
        'Pilih foto JPG, PNG, atau WebP langsung dari perangkat Anda.',
        'Tunggu pemrosesan lokal selesai lalu cek hasil dengan geser Sebelum/Sesudah.',
        'Unduh transparan (PNG) atau pilih warna latar merah, biru, maupun putih.',
      ],
    },
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F08',
    theme: {
      iconBg: '#0F766E',
      cardBg: '#F0FDFA',
      buttonBg: '#0F766E',
      buttonHoverBg: '#115E59',
    },
  },
  {
    id: 'video-to-mp3',
    name: {
      en: 'Video to MP3 Converter',
      id: 'Video ke MP3',
    },
    shortName: {
      en: 'Video to MP3',
      id: 'Video ke MP3',
    },
    path: '/video-to-mp3',
    legacyPath: '/tools/video-to-mp3',
    icon: 'bx-music',
    cardDescription: {
      en: 'Extract clean MP3 audio from local MP4, MOV, or WebM videos offline.',
      id: 'Ubah file video MP4, MOV, atau WebM menjadi audio MP3 langsung di perangkat.',
    },
    description: {
      en: 'Extract MP3 audio from your local video files directly on your device without uploading anything.',
      id: 'Ambil suara MP3 dari file video lokal langsung di perangkat Anda tanpa mengunggah file.',
    },
    detailSteps: {
      en: [
        'Choose a video file (MP4, MOV, WebM, or MKV) from your device.',
        'Pick your preferred audio quality (128, 192, or 320 kbps).',
        'Preview the extracted audio and download the MP3 file.',
      ],
      id: [
        'Pilih file video (MP4, MOV, WebM, atau MKV) dari perangkat Anda.',
        'Tentukan kualitas suara yang diinginkan (128, 192, atau 320 kbps).',
        'Dengarkan pratinjau audio lalu unduh file MP3 hasil konversi.',
      ],
    },
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F07',
    theme: {
      iconBg: '#C2410C',
      cardBg: '#FFF7ED',
      buttonBg: '#C2410C',
      buttonHoverBg: '#9A3412',
    },
  },
  {
    id: 'upscale',
    name: {
      en: 'AI Image Upscaler HD/4K',
      id: 'Perbesar Gambar HD/4K',
    },
    shortName: {
      en: 'Image Upscaler',
      id: 'Perbesar Gambar',
    },
    path: '/upscale',
    legacyPath: '/tools/upscale',
    icon: 'bx-expand-alt',
    cardDescription: {
      en: 'Sharpen and enlarge blurry photos up to 2x or 4x right in your browser.',
      id: 'Pertajam dan perbesar foto buram hingga 2x atau 4x langsung di browser.',
    },
    description: {
      en: 'Enhance sharpness and upscale blurry images up to 2x or 4x locally on your device.',
      id: 'Tingkatkan ketajaman dan ukuran foto buram hingga 2x atau 4x langsung di perangkat Anda.',
    },
    detailSteps: {
      en: [
        'Select the photo you want to enlarge and sharpen.',
        'Choose 2x (HD) or 4x (Ultra HD) scaling and start processing.',
        'Compare Before & After clarity, then save as PNG or JPG.',
      ],
      id: [
        'Pilih gambar yang ingin diperbesar dan dipertajam.',
        'Pilih pembesaran 2x (HD) atau 4x (Ultra HD) lalu mulai proses.',
        'Bandingkan ketajaman Sebelum & Sesudah lalu unduh dalam format PNG atau JPG.',
      ],
    },
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F09',
    theme: {
      iconBg: '#6D28D9',
      cardBg: '#F5F3FF',
      buttonBg: '#6D28D9',
      buttonHoverBg: '#5B21B6',
    },
  },
  {
    id: 'qr-code',
    name: {
      en: 'Text to QR Code',
      id: 'Teks ke QR Code',
    },
    shortName: {
      en: 'QR Code',
      id: 'QR Code',
    },
    path: '/qr-code',
    legacyPath: '/tools/qr-code',
    icon: 'bx-qr',
    cardDescription: {
      en: 'Generate instant QR codes with custom colors and export PNG or SVG.',
      id: 'Buat QR Code instan dengan warna pilihan sendiri dan unduh PNG atau SVG.',
    },
    description: {
      en: 'Create instant QR codes from any text or link with custom colors, ready to download in PNG or SVG.',
      id: 'Buat QR Code instan dari teks atau tautan dengan warna pilihan sendiri dan unduh PNG atau SVG.',
    },
    detailSteps: {
      en: [
        'Type any text or paste a URL to turn into a QR Code.',
        'Customize dot and background colors to match your style.',
        'Download print-ready PNG or SVG files instantly.',
      ],
      id: [
        'Ketik teks atau tempel tautan yang ingin dijadikan QR Code.',
        'Sesuaikan warna titik dan warna latar belakang sesuai selera.',
        'Unduh gambar QR Code siap cetak dalam format PNG atau SVG.',
      ],
    },
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F05',
    theme: {
      iconBg: '#15803D',
      cardBg: '#F0FDF4',
      buttonBg: '#15803D',
      buttonHoverBg: '#166534',
    },
  },
  {
    id: 'password',
    name: {
      en: 'Secure Password Generator',
      id: 'Generator Kata Sandi',
    },
    shortName: {
      en: 'Password',
      id: 'Kata Sandi',
    },
    path: '/password',
    legacyPath: '/tools/password',
    icon: 'bx-key',
    cardDescription: {
      en: 'Create strong, unpredictable random passwords locally on your device.',
      id: 'Buat kata sandi acak yang kuat dan aman langsung di perangkat Anda.',
    },
    description: {
      en: 'Generate strong random passwords locally in your browser without ever saving or sending them anywhere.',
      id: 'Buat kata sandi acak yang kuat dan sulit ditebak langsung di perangkat Anda tanpa tersimpan.',
    },
    detailSteps: {
      en: [
        'Adjust length and character types (uppercase, numbers, symbols).',
        'Check the live password strength meter.',
        'Click Copy to use it right away for your account.',
      ],
      id: [
        'Atur panjang kata sandi dan jenis karakter (huruf besar, angka, simbol).',
        'Periksa indikator kekuatan kata sandi secara langsung.',
        'Klik Salin untuk langsung memakainya di akun Anda.',
      ],
    },
    privacyMode: 'browser',
    category: 'converter',
    group: 'browser',
    targetPhase: 'F05',
    theme: {
      iconBg: '#BE185D',
      cardBg: '#FDF2F8',
      buttonBg: '#BE185D',
      buttonHoverBg: '#9D174D',
    },
  },
] as const;

export const DOWNLOADER_TOOLS = TOOLS_CATALOG.filter((t) => t.category === 'downloader');
export const CONVERTER_TOOLS = TOOLS_CATALOG.filter((t) => t.category === 'converter');
export const BROWSER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'browser');
export const SERVER_TOOLS = TOOLS_CATALOG.filter((t) => t.group === 'server');
