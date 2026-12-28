import { DownloaderWorkspace } from '../components/tools/downloader/DownloaderWorkspace';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

const TIKTOK_TOOL = TOOLS_CATALOG.find((item) => item.id === 'tiktok')!;
const TIKTOK_HOSTS = ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'm.tiktok.com'] as const;

export function TikTokDownloaderPage() {
  return (
    <DownloaderWorkspace
      platform="tiktok"
      tool={TIKTOK_TOOL}
      placeholderUrl="https://www.tiktok.com/@username/video/..."
      allowedHosts={TIKTOK_HOSTS}
    />
  );
}
