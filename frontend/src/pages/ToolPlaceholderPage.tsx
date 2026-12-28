import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PrivacyBadge } from '../components/layout';
import { Button, Card, EmptyState, ToolBrandIcon } from '../components/ui';
import type { ToolCatalogItem } from '../data/toolsCatalog';
import { useLanguage } from '../i18n';

export interface ToolPlaceholderPageProps {
  tool: ToolCatalogItem;
}

export function ToolPlaceholderPage({ tool }: ToolPlaceholderPageProps) {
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
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex flex-col gap-3 pb-5 border-b-2 border-[var(--border-default)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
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
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0">
          {description}
        </p>
      </header>

      <EmptyState
        icon={tool.icon}
        title={t.toolPage.comingSoonTitle(shortName)}
        description={t.toolPage.comingSoonDescription}
        action={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full sm:w-auto">
            <Link to={backCategoryPath} className="no-underline w-full sm:w-auto">
              <Button
                variant="primary"
                size="sm"
                leftIcon="bx-arrow-back"
                className="w-full sm:w-auto"
              >
                {backCategoryLabel}
              </Button>
            </Link>
            <Link to="/" className="no-underline w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                leftIcon="bx-home-alt"
                className="w-full sm:w-auto"
              >
                {t.toolPage.allToolsButton}
              </Button>
            </Link>
          </div>
        }
      />

      <Card variant="ceramic" padding="md" className="space-y-3">
        <h2 className="m-0">{t.toolPage.howToUseHeading(shortName)}</h2>
        <ol className="list-decimal space-y-2 pl-5 m-0 text-[0.9375rem] text-[var(--text-secondary)]">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
