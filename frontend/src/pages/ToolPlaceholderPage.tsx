import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/layout';
import { Button, EmptyState } from '../components/ui';
import type { ToolCatalogItem } from '../data/toolsCatalog';

export interface ToolPlaceholderPageProps {
  tool: ToolCatalogItem;
}

export function ToolPlaceholderPage({ tool }: ToolPlaceholderPageProps) {
  useEffect(() => {
    document.title = `${tool.name} | KaryakuTools`;
  }, [tool.name]);

  return (
    <div className="space-y-6">
      <ToolHeader
        title={tool.name}
        description={tool.description}
        privacyMode={tool.privacyMode}
      />

      <EmptyState
        icon={tool.icon}
        title={`Halaman ${tool.shortName} dijadwalkan pada tahap ${tool.targetPhase}`}
        description="Saat ini seluruh komponen dasar dan kerangka navigasi (Phase F01 dan F02) sedang ditinjau. Setelah disetujui, halaman alat ini akan dibangun menggunakan komponen yang sama."
        action={
          <Link to="/" className="no-underline">
            <Button variant="primary" leftIcon="bx-grid-alt">
              Kembali ke Katalog Komponen
            </Button>
          </Link>
        }
      />
    </div>
  );
}
