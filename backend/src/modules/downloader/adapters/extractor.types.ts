import type {
  DownloaderPlatform,
  DownloadTokenPayload,
} from '../downloader.types.js';

export interface RawMediaFormat {
  formatId: string;
  ext: string;
  vcodec: string | null;
  acodec: string | null;
  height: number | null;
  width: number | null;
  filesize: number | null;
  filesizeApprox: number | null;
  formatNote: string | null;
  abr: number | null;
  tbr: number | null;
  url: string | null;
  hasWatermarkHint: boolean;
}

export interface RawMediaMetadata {
  platform: DownloaderPlatform;
  sourceUrl: string;
  title: string;
  author: string | null;
  durationSeconds: number | null;
  thumbnailUrl: string | null;
  isLive: boolean;
  formats: RawMediaFormat[];
}

export interface DownloadStreamHandle {
  stream: ReadableStream<Uint8Array>;
  contentType: string;
  contentLength?: number;
  cleanup: () => Promise<void>;
}

export interface IMediaExtractorAdapter {
  inspect(platform: DownloaderPlatform, url: string): Promise<RawMediaMetadata>;
  openDownloadStream(
    payload: DownloadTokenPayload,
    signal?: AbortSignal,
  ): Promise<DownloadStreamHandle>;
  killActiveProcesses(): void;
}
