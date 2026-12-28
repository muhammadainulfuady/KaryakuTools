export const DOWNLOADER_PLATFORMS = ['tiktok', 'youtube', 'capcut'] as const;
export type DownloaderPlatform = (typeof DOWNLOADER_PLATFORMS)[number];

export const DOWNLOAD_EXTENSIONS = ['mp4', 'mp3'] as const;
export type DownloadExtension = (typeof DOWNLOAD_EXTENSIONS)[number];

export const DOWNLOAD_MODES = ['direct-stream', 'merge-mp4', 'extract-mp3'] as const;
export type DownloadMode = (typeof DOWNLOAD_MODES)[number];

export type DownloadFormatType = 'video' | 'audio';
export type DownloadQualityBadge = '4K' | 'HD' | 'SD' | 'AUDIO';

export interface DownloadTokenPayload {
  platform: DownloaderPlatform;
  url: string;
  formatSelector: string;
  ext: DownloadExtension;
  filename: string;
  mode: DownloadMode;
  /** Unix timestamp dalam detik saat token kedaluwarsa */
  exp: number;
}

export interface MediaFormatOption {
  id: string;
  label: string;
  qualityBadge: DownloadQualityBadge;
  type: DownloadFormatType;
  ext: DownloadExtension;
  hasWatermark: boolean;
  resolution: string | null;
  filesizeApproxBytes: number | null;
  downloadToken: string;
}

export interface InspectedMediaResult {
  platform: DownloaderPlatform;
  title: string;
  author: string | null;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  formats: MediaFormatOption[];
}
