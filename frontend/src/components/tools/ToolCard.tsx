import { Link } from 'react-router-dom';
import type { ToolCatalogItem } from '../../data/toolsCatalog';
import { PrivacyBadge } from '../layout/PrivacyBadge';
import { InfoTooltip, ToolBrandIcon } from '../ui';

export interface ToolCardProps {
  tool: ToolCatalogItem;
}

/**
 * Kartu alat dengan warna identitas unik & ikon aplikasi asli (YouTube, TikTok, CapCut, dst.).
 */
export function ToolCard({ tool }: ToolCardProps) {
  return (
    <article
      style={{
        backgroundColor: tool.theme.cardBg,
      }}
      className="kt-card kt-card-interactive p-4 flex flex-col justify-between gap-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            style={{
              backgroundColor: tool.theme.iconBg,
              boxShadow: 'var(--shadow-control-sm)',
            }}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[10px] border-2 border-[var(--ink-border)] text-[#ffffff] shrink-0"
          >
            <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[1rem] font-extrabold text-[var(--text-primary)] m-0 leading-snug">
              {tool.shortName}
            </h2>
          </div>
        </div>

        <InfoTooltip label={`Penjelasan ${tool.name}`} content={tool.description} />
      </div>

      <div className="flex items-center">
        <PrivacyBadge mode={tool.privacyMode} />
      </div>

      <Link
        to={tool.path}
        style={{ backgroundColor: tool.theme.buttonBg }}
        className="kt-btn inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 text-[0.875rem] font-bold text-[#ffffff] no-underline w-full hover:brightness-95"
      >
        <span>Buka {tool.shortName}</span>
        <i className="bx bx-right-arrow-alt text-[1.1rem]" aria-hidden="true" />
      </Link>
    </article>
  );
}
