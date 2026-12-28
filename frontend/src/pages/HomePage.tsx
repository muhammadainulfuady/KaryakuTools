import { useEffect } from 'react';
import { ToolCard } from '../components/tools/ToolCard';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { useLanguage } from '../i18n';

export function HomePage() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t.home.docTitle;
  }, [t.home.docTitle]);

  return (
    <div className="space-y-6">
      <section className="space-y-1.5 max-w-2xl">
        <h1>{t.home.heading}</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0">
          {t.home.subtitle}
        </p>
      </section>

      <section aria-label={t.home.toolsGridAria}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS_CATALOG.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>
    </div>
  );
}
