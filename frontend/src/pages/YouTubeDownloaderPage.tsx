import { DownloaderWorkspace } from '../components/tools/downloader/DownloaderWorkspace';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

const YOUTUBE_TOOL = TOOLS_CATALOG.find((item) => item.id === 'youtube')!;
const YOUTUBE_HOSTS = ['youtube.com', 'youtu.be', 'm.youtube.com', 'music.youtube.com'] as const;

export function YouTubeDownloaderPage() {
  return (
    <DownloaderWorkspace
      platform="youtube"
      tool={YOUTUBE_TOOL}
      placeholderUrl="https://www.youtube.com/watch?v=..."
      allowedHosts={YOUTUBE_HOSTS}
    />
  );
}
