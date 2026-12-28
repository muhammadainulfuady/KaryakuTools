import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';
import { useLanguage } from '../i18n';

export function AboutPage() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t.about.docTitle;
  }, [t.about.docTitle]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-2">
        <h1>{t.about.heading}</h1>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0">
          {t.about.subtitle}
        </p>
      </header>

      <Card variant="sky" className="space-y-2.5">
        <h2 className="m-0">{t.about.problemTitle}</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          {t.about.problemP1}
        </p>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          {t.about.problemP2}
        </p>
      </Card>

      <Card variant="mint" className="space-y-2.5">
        <h2 className="m-0">{t.about.principlesTitle}</h2>
        <ul className="space-y-2 pl-5 m-0 text-[0.9375rem] text-[var(--text-secondary)]">
          <li>
            <strong className="text-[var(--text-primary)]">
              {t.about.principle1Lead}
            </strong>{' '}
            {t.about.principle1Text}
          </li>
          <li>
            <strong className="text-[var(--text-primary)]">
              {t.about.principle2Lead}
            </strong>{' '}
            {t.about.principle2Text}
          </li>
          <li>
            <strong className="text-[var(--text-primary)]">
              {t.about.principle3Lead}
            </strong>{' '}
            {t.about.principle3Text}
          </li>
        </ul>
      </Card>

      <Card variant="butter" className="space-y-3.5">
        <h2 className="m-0">{t.about.creatorTitle}</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] m-0 leading-relaxed">
          {t.about.creatorBeforeName}{' '}
          <strong className="text-[var(--text-primary)]">Muhammad Ainul Fuady</strong>{' '}
          {t.about.creatorAfterName}
        </p>
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <a
            href="https://github.com/muhammadainulfuady/KaryakuTools"
            target="_blank"
            rel="noreferrer"
            className="no-underline"
          >
            <Button variant="primary" size="sm" leftIcon="bxl-github">
              {t.about.githubButton}
            </Button>
          </a>
          <Link to="/privacy" className="no-underline">
            <Button variant="outline" size="sm" leftIcon="bx-shield-quarter">
              {t.about.privacyButton}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
