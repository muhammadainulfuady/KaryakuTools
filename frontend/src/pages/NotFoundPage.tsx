import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, EmptyState } from '../components/ui';
import { useLanguage } from '../i18n';

export function NotFoundPage() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t.notFound.docTitle;
  }, [t.notFound.docTitle]);

  return (
    <div className="py-8">
      <EmptyState
        icon="bx-compass"
        title={t.notFound.title}
        description={t.notFound.description}
        action={
          <Link to="/" className="no-underline w-full sm:w-auto">
            <Button
              variant="primary"
              size="sm"
              leftIcon="bx-home-alt"
              className="w-full sm:w-auto"
            >
              {t.notFound.backHome}
            </Button>
          </Link>
        }
      />
    </div>
  );
}
