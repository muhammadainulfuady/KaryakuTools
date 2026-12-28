import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrivacyBadge } from '../components/layout';
import {
  Button,
  Card,
  EmptyState,
  InfoTooltip,
  Input,
  Tabs,
  type TabItem,
} from '../components/ui';
import { TOOLS_CATALOG, type ToolCatalogItem } from '../data/toolsCatalog';

const FILTER_TABS: readonly TabItem[] = [
  { id: 'all', label: 'Semua', count: TOOLS_CATALOG.length },
  {
    id: 'browser',
    label: 'Diproses di Perangkat',
    icon: 'bx-shield-quarter',
    count: TOOLS_CATALOG.filter((t) => t.group === 'browser').length,
  },
  {
    id: 'server',
    label: 'Tautan & Video',
    icon: 'bx-globe',
    count: TOOLS_CATALOG.filter((t) => t.group === 'server').length,
  },
];

function cardVariantForTool(tool: ToolCatalogItem): 'mint' | 'sky' | 'ceramic' {
  if (tool.privacyMode === 'browser') return 'mint';
  if (tool.privacyMode === 'public') return 'sky';
  return 'ceramic';
}

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    document.title = 'KaryakuTools: 9 Alat Harian Gratis Tanpa Login';
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      if (category !== 'all' && tool.group !== category) {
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
    <div className="space-y-7">
      <header className="space-y-2">
        <h1>Alat Harian Gratis, Langsung Pakai</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] max-w-2xl m-0">
          Pilih alat yang Anda butuhkan tanpa daftar akun. Foto, video lokal, QR Code, dan kata sandi diproses langsung di perangkat Anda.
        </p>
      </header>

      {/* Pencarian & filter kategori nyata */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="w-full md:max-w-sm">
          <Input
            label="Cari alat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Misalnya: QR Code, TikTok, MP3..."
          />
        </div>

        <Tabs
          items={FILTER_TABS}
          activeId={category}
          onChange={setCategory}
          ariaLabel="Filter kategori alat"
        />
      </div>

      {/* Katalog 9 Alat (1 / 2 / 3 kolom responsif) */}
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
            <Card
              key={tool.id}
              variant={cardVariantForTool(tool)}
              interactive
              className="flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    style={
                      tool.privacyMode === 'browser'
                        ? {
                            background: 'var(--clay-btn-success)',
                            boxShadow: 'var(--shadow-clay-btn-success)',
                          }
                        : {
                            background: 'var(--clay-btn-primary)',
                            boxShadow: 'var(--shadow-clay-btn-primary)',
                          }
                    }
                    className="inline-flex items-center justify-center w-11 h-11 rounded-[14px] text-[#ffffff] shrink-0"
                  >
                    <i className={`bx ${tool.icon} text-[1.35rem]`} />
                  </span>
                  <h2 className="text-[1.0625rem] font-semibold m-0 leading-snug">
                    {tool.shortName}
                  </h2>
                </div>

                <InfoTooltip
                  label={`Penjelasan ${tool.name}`}
                  content={tool.description}
                />
              </div>

              <div className="flex items-center">
                <PrivacyBadge mode={tool.privacyMode} />
              </div>

              <Link to={tool.path} className="no-underline">
                <Button
                  variant={tool.privacyMode === 'browser' ? 'success' : 'primary'}
                  size="sm"
                  fullWidth
                >
                  Buka Alat
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
