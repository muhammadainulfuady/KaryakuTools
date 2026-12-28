import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PrivacyBadge } from '../components/layout';
import { Button, Card, EmptyState, ToolBrandIcon } from '../components/ui';
import type { ToolCatalogItem } from '../data/toolsCatalog';

export interface ToolPlaceholderPageProps {
  tool: ToolCatalogItem;
}

export function ToolPlaceholderPage({ tool }: ToolPlaceholderPageProps) {
  useEffect(() => {
    document.title = `${tool.name} | KaryakuTools`;
  }, [tool.name]);

  const backCategoryPath = tool.category === 'downloader' ? '/downloader' : '/converter';
  const backCategoryLabel =
    tool.category === 'downloader' ? 'Ke Downloader' : 'Ke Converter';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex flex-col gap-3 pb-5 border-b-2 border-[var(--border-default)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: tool.theme.iconBg,
                boxShadow: 'var(--shadow-control-sm)',
              }}
              className="inline-flex items-center justify-center w-12 h-12 rounded-[13px] border-2 border-[var(--ink-border)] text-[#ffffff] shrink-0"
            >
              <ToolBrandIcon toolId={tool.id} className="w-6 h-6" />
            </span>
            <h1 className="m-0">{tool.name}</h1>
          </div>
          <PrivacyBadge mode={tool.privacyMode} />
        </div>
        <p className="text-[1rem] text-[var(--text-secondary)] m-0">
          {tool.description}
        </p>
      </header>

      <EmptyState
        icon={tool.icon}
        title={`Area kerja ${tool.shortName} sedang disiapkan`}
        description="Halaman ini sudah terhubung dengan rute permanennya dan akan segera diaktifkan penuh pada tahap fitur berikutnya."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link to={backCategoryPath} className="no-underline">
              <Button variant="primary" size="sm" leftIcon="bx-arrow-back">
                {backCategoryLabel}
              </Button>
            </Link>
            <Link to="/" className="no-underline">
              <Button variant="outline" size="sm" leftIcon="bx-home-alt">
                Semua Alat
              </Button>
            </Link>
          </div>
        }
      />

      <Card variant="ceramic" className="space-y-3.5">
        <h2 className="m-0">Cara Menggunakan {tool.shortName}</h2>
        <ol className="space-y-2.5 pl-5 m-0 text-[0.9375rem] text-[var(--text-secondary)]">
          {tool.detailSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
