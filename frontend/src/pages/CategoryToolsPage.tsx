import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ToolCard } from '../components/tools/ToolCard';
import { Button } from '../components/ui';
import {
  CONVERTER_TOOLS,
  DOWNLOADER_TOOLS,
  type ToolCategory,
} from '../data/toolsCatalog';
import { useLanguage } from '../i18n';

export interface CategoryToolsPageProps {
  category: ToolCategory;
}

export function CategoryToolsPage({ category }: CategoryToolsPageProps) {
  const { t } = useLanguage();
  const meta = t.categories[category];
  const tools = category === 'downloader' ? DOWNLOADER_TOOLS : CONVERTER_TOOLS;

  useEffect(() => {
    document.title = meta.docTitle;
  }, [meta.docTitle]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1>{meta.title}</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify max-w-2xl m-0">
          {meta.description}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>

      <div>
        <Link to="/" className="no-underline block sm:inline-block">
          <Button
            variant="outline"
            size="sm"
            leftIcon="bx-arrow-back"
            className="w-full sm:w-auto"
          >
            {t.categories.viewAllTools}
          </Button>
        </Link>
      </div>
    </div>
  );
}
