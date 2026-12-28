import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolCard } from '../components/tools/ToolCard';
import { Button } from '../components/ui';
import {
  CONVERTER_TOOLS,
  DOWNLOADER_TOOLS,
  type ToolCategory,
} from '../data/toolsCatalog';

export interface CategoryToolsPageProps {
  category: ToolCategory;
}

const CATEGORY_META: Record<
  ToolCategory,
  { title: string; pageTitle: string; description: string }
> = {
  downloader: {
    title: 'Downloader Video & Audio',
    pageTitle: 'Downloader Video | KaryakuTools',
    description:
      'Pilih platform di bawah ini untuk menyimpan video HD/SD atau mengambil audio MP3 tanpa tanda air dan tanpa menyimpan file Anda.',
  },
  converter: {
    title: 'Converter & Utilitas Harian',
    pageTitle: 'Converter & Utilitas | KaryakuTools',
    description:
      'Kumpulan alat edit foto, konversi video ke MP3, buat QR Code, kata sandi, dan tautan pendek custom langsung di browser Anda.',
  },
};

export function CategoryToolsPage({ category }: CategoryToolsPageProps) {
  const meta = CATEGORY_META[category];
  const tools = category === 'downloader' ? DOWNLOADER_TOOLS : CONVERTER_TOOLS;

  useEffect(() => {
    document.title = meta.pageTitle;
  }, [meta.pageTitle]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1>{meta.title}</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] max-w-2xl m-0">
          {meta.description}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      <div>
        <Link to="/" className="no-underline">
          <Button variant="outline" size="sm" leftIcon="bx-arrow-back">
            Lihat Semua 9 Alat
          </Button>
        </Link>
      </div>
    </div>
  );
}
