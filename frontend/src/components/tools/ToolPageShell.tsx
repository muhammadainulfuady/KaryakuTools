import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ToolCatalogItem } from '../../data/toolsCatalog';
import { useLanguage } from '../../i18n';
import { PrivacyBadge } from '../layout';
import { Button, Card, ToolBrandIcon } from '../ui';

export interface ToolPageShellProps {
  tool: ToolCatalogItem;
  children: ReactNode;
}

/**
 * Kerangka konsisten untuk seluruh 9 halaman alat KaryakuTools:
 * Header berikon resmi + area kerja utama above-the-fold + panduan langkah ringkas.
 */
export function ToolPageShell({ tool, children }: ToolPageShellProps) {
  const { language, t, pick } = useLanguage();
  const toolName = pick(tool.name);
  const shortName = pick(tool.shortName);
  const description = pick(tool.description);
  const steps = tool.detailSteps[language];

  useEffect(() => {
    document.title = `${toolName} | KaryakuTools`;
  }, [toolName]);

  const backCategoryPath = tool.category === 'downloader' ? '/downloader' : '/converter';
  const backCategoryLabel = t.categories[tool.category].backLabel;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2.5 pb-5 border-b-2 border-[var(--border-default)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              style={{
                backgroundColor: tool.theme.iconBg,
                boxShadow: 'var(--shadow-control-sm)',
              }}
              className="inline-flex items-center justify-center w-11 h-11 rounded-[11px] border-2 border-[var(--ink-border)] text-[#ffffff] shrink-0"
            >
              <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
            </span>
            <h1 className="m-0">{toolName}</h1>
          </div>
          {tool.privacyMode === 'browser' && <PrivacyBadge mode="browser" />}
        </div>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify max-w-3xl m-0">
          {description}
        </p>
      </header>

      <div className="space-y-5">{children}</div>

      <Card variant="ceramic" padding="md" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="m-0">{t.toolPage.howToUseHeading(shortName)}</h2>
          <Link to={backCategoryPath} className="no-underline w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-arrow-back"
              className="w-full sm:w-auto"
            >
              {backCategoryLabel}
            </Button>
          </Link>
        </div>
        <ol className="list-decimal space-y-2 pl-5 m-0 text-[0.9375rem] text-[var(--text-secondary)]">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
