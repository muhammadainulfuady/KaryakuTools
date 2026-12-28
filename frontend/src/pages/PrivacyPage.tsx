import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolHeader } from '../components/layout';
import { Button, Card, ToolBrandIcon } from '../components/ui';
import { BROWSER_TOOLS, SERVER_TOOLS } from '../data/toolsCatalog';
import { useLanguage } from '../i18n';
import { cn } from '../utils/cn';

export function PrivacyPage() {
  const { t, pick } = useLanguage();

  useEffect(() => {
    document.title = t.privacy.docTitle;
  }, [t.privacy.docTitle]);

  return (
    <div className="space-y-6">
      <ToolHeader
        title={t.privacy.heading}
        description={t.privacy.subtitle}
        privacyMode="browser"
      />

      <Card variant="mint" padding="md" className="space-y-4">
        <div className="space-y-1.5">
          <h2 className="m-0">{t.privacy.browserSectionTitle}</h2>
          <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 max-w-3xl">
            {t.privacy.browserSectionDesc}
          </p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 list-none p-0 m-0">
          {BROWSER_TOOLS.map((tool, index) => {
            const isLastOdd =
              index === BROWSER_TOOLS.length - 1 && BROWSER_TOOLS.length % 2 === 1;
            return (
              <li
                key={tool.id}
                className={cn(
                  'flex items-start gap-3 p-3.5 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--ink-border)]',
                  isLastOdd && 'sm:col-span-2',
                )}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: tool.theme.iconBg }}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] border-2 border-[var(--ink-border)] text-[#ffffff] shrink-0"
                >
                  <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0 leading-snug">
                    {pick(tool.name)}
                  </p>
                  <p className="text-[0.8125rem] text-[var(--text-secondary)] m-0 leading-relaxed">
                    {pick(tool.cardDescription)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card variant="sky" padding="md" className="space-y-4">
        <div className="space-y-1.5">
          <h2 className="m-0">{t.privacy.serverSectionTitle}</h2>
          <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 max-w-3xl">
            {t.privacy.serverSectionDesc}
          </p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 list-none p-0 m-0">
          {SERVER_TOOLS.map((tool) => (
            <li
              key={tool.id}
              className="flex items-start gap-3 p-3.5 rounded-[12px] bg-[var(--bg-surface)] border-2 border-[var(--ink-border)]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: tool.theme.iconBg }}
                className="inline-flex items-center justify-center w-9 h-9 rounded-[9px] border-2 border-[var(--ink-border)] text-[#ffffff] shrink-0"
              >
                <ToolBrandIcon toolId={tool.id} className="w-5 h-5" />
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[0.9375rem] font-bold text-[var(--text-primary)] m-0 leading-snug">
                  {pick(tool.name)}
                </p>
                <p className="text-[0.8125rem] text-[var(--text-secondary)] m-0 leading-relaxed">
                  {pick(tool.cardDescription)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div>
        <Link to="/" className="no-underline block sm:inline-block">
          <Button
            variant="secondary"
            size="sm"
            leftIcon="bx-arrow-back"
            className="w-full sm:w-auto"
          >
            {t.privacy.backHome}
          </Button>
        </Link>
      </div>
    </div>
  );
}
