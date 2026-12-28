import { DownloaderWorkspace } from '../components/tools/downloader/DownloaderWorkspace';
import { TOOLS_CATALOG } from '../data/toolsCatalog';

const CAPCUT_TOOL = TOOLS_CATALOG.find((item) => item.id === 'capcut')!;
const CAPCUT_HOSTS = ['capcut.com', 'capcut.net'] as const;

export function CapCutDownloaderPage() {
  return (
    <DownloaderWorkspace
      platform="capcut"
      tool={CAPCUT_TOOL}
      placeholderUrl="https://www.capcut.com/t/..."
      allowedHosts={CAPCUT_HOSTS}
    />
  );
}
