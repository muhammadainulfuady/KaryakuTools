import { Link } from 'react-router-dom';
import type { ToolCatalogItem } from '../../data/toolsCatalog';
import { useLanguage } from '../../i18n';
import { ToolBrandIcon } from '../ui';

export interface ToolCardProps {
  tool: ToolCatalogItem;
}

/**
 * Kartu alat ringkas dengan ikon asli, warna unik, dan penjelasan singkat tanpa tag tambahan.
 */
export function ToolCard({ tool }: ToolCardProps) {
  const { t, pick } = useLanguage();
  const shortName = pick(tool.shortName);
  const cardDesc = pick(tool.cardDescription);

  return (
    <article
      style={{
        backgroundColor: tool.theme.cardBg,
      }}
      className="kt-card kt-card-interactive p-4 flex flex-col justify-between gap-3.5"
    >
      <div className="space-y-2.5">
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
          <h2 className="text-[1rem] font-extrabold text-[var(--text-primary)] m-0 leading-snug">
            {shortName}
          </h2>
        </div>

        <p className="text-[0.8125rem] leading-relaxed text-[var(--text-secondary)] m-0">
          {cardDesc}
        </p>
      </div>

      <Link
        to={tool.path}
        style={{ backgroundColor: tool.theme.buttonBg }}
        className="kt-btn inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 text-[0.875rem] font-bold text-[#ffffff] no-underline w-full hover:brightness-95"
      >
        <span>
          {t.home.openToolPrefix} {shortName}
        </span>
        <i className="bx bx-right-arrow-alt text-[1.1rem]" aria-hidden="true" />
      </Link>
    </article>
  );
}
