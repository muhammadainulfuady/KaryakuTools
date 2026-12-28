import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToolCard } from '../components/tools/ToolCard';
import {
  Button,
  EmptyState,
  Input,
  Tabs,
  ToolBrandIcon,
  type TabItem,
} from '../components/ui';
import {
  CONVERTER_TOOLS,
  DOWNLOADER_TOOLS,
  TOOLS_CATALOG,
} from '../data/toolsCatalog';

const FILTER_TABS: readonly TabItem[] = [
  { id: 'all', label: 'Semua', count: TOOLS_CATALOG.length },
  {
    id: 'downloader',
    label: 'Downloader',
    icon: 'bx-download',
    count: DOWNLOADER_TOOLS.length,
  },
  {
    id: 'converter',
    label: 'Converter & Alat',
    icon: 'bx-slider-alt',
    count: CONVERTER_TOOLS.length,
  },
];

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    document.title = 'KaryakuTools: 9 Alat Harian Gratis Tanpa Login';
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      if (category !== 'all' && tool.category !== category) {
        return false;
      }
      if (q.length === 0) {
        return true;
      }
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortName.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, category]);

  return (
    <div className="space-y-10">
      {/* Hero Landing Page */}
      <section className="space-y-5">
        <div className="space-y-2.5 max-w-2xl">
          <h1>9 Alat Harian Gratis, Langsung Pakai</h1>
          <p className="text-[1rem] text-[var(--text-secondary)] m-0">
            Pilih langsung alat yang Anda perlukan tanpa daftar akun. Foto, video lokal, QR Code, dan kata sandi diproses langsung di perangkat Anda.
          </p>
        </div>

        {/* Akses cepat langsung klik ikon aplikasi */}
        <div
          aria-label="Akses cepat alat populer"
          className="flex flex-wrap items-center gap-2.5"
        >
          {TOOLS_CATALOG.slice(0, 6).map((tool) => (
            <Link
              key={tool.id}
              to={tool.path}
              className="kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-11 pl-2 pr-3.5 text-[0.875rem] font-bold text-[var(--text-primary)] no-underline"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: tool.theme.iconBg }}
                className="inline-flex items-center justify-center w-7 h-7 rounded-[7px] border border-[var(--ink-border)] text-[#ffffff]"
              >
                <ToolBrandIcon toolId={tool.id} className="w-4 h-4" />
              </span>
              <span>{tool.shortName}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Pencarian & filter kategori nyata */}
      <section aria-label="Pencarian dan daftar alat" className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="w-full md:max-w-sm">
            <Input
              label="Cari alat"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Misalnya: YouTube, TikTok, CapCut, QR..."
            />
          </div>

          <Tabs
            items={FILTER_TABS}
            activeId={category}
            onChange={setCategory}
            ariaLabel="Filter kategori alat"
          />
        </div>

        {filteredTools.length === 0 ? (
          <EmptyState
            icon="bx-search"
            title="Alat tidak ditemukan"
            description={`Tidak ada alat yang cocok dengan pencarian "${searchQuery}".`}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('all');
                }}
              >
                Tampilkan Semua Alat
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
