import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo, Button, Card } from '../components/ui';
import { useLanguage } from '../i18n';

export function AboutPage() {
  const { t } = useLanguage();

  useEffect(() => {
    document.title = t.about.docTitle;
  }, [t.about.docTitle]);

  const principles = [
    { lead: t.about.principle1Lead, text: t.about.principle1Text },
    { lead: t.about.principle2Lead, text: t.about.principle2Text },
    { lead: t.about.principle3Lead, text: t.about.principle3Text },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-2.5 max-w-2xl">
        <div className="flex items-center gap-3.5">
          <BrandLogo size={52} className="shrink-0" />
          <h1 className="m-0">{t.about.heading}</h1>
        </div>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0">
          {t.about.subtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <Card variant="sky" padding="md" className="space-y-3">
          <h2 className="m-0">{t.about.problemTitle}</h2>
          <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 leading-relaxed">
            {t.about.problemP1}
          </p>
          <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 leading-relaxed">
            {t.about.problemP2}
          </p>
        </Card>

        <Card variant="mint" padding="md" className="space-y-3">
          <h2 className="m-0">{t.about.principlesTitle}</h2>
          <ul className="list-none p-0 m-0 space-y-3">
            {principles.map((item) => (
              <li
                key={item.lead}
                className="text-[0.9375rem] text-[var(--text-secondary)] text-justify leading-relaxed"
              >
                <strong className="text-[var(--text-primary)]">{item.lead}</strong>{' '}
                {item.text}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card variant="ceramic" padding="md" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <BrandLogo size={64} className="shrink-0" />
          <div className="space-y-2 min-w-0">
            <h2 className="m-0">{t.about.logoMeaningTitle}</h2>
            <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 leading-relaxed">
              {t.about.logoMeaningLead}
            </p>
            <ul className="list-none p-0 m-0 space-y-2 pt-1">
              <li className="text-[0.9375rem] text-[var(--text-secondary)] text-justify leading-relaxed">
                <strong className="text-[var(--text-primary)]">
                  {t.about.logoPoint1Lead}
                </strong>{' '}
                {t.about.logoPoint1Text}
              </li>
              <li className="text-[0.9375rem] text-[var(--text-secondary)] text-justify leading-relaxed">
                <strong className="text-[var(--text-primary)]">
                  {t.about.logoPoint2Lead}
                </strong>{' '}
                {t.about.logoPoint2Text}
              </li>
              <li className="text-[0.9375rem] text-[var(--text-secondary)] text-justify leading-relaxed">
                <strong className="text-[var(--text-primary)]">
                  {t.about.logoPoint3Lead}
                </strong>{' '}
                {t.about.logoPoint3Text}
              </li>
            </ul>
          </div>
        </div>
      </Card>

      <Card variant="butter" padding="md" className="space-y-3.5">
        <h2 className="m-0">{t.about.creatorTitle}</h2>
        <p className="text-[0.9375rem] text-[var(--text-secondary)] text-justify m-0 leading-relaxed max-w-3xl">
          {t.about.creatorBeforeName}{' '}
          <strong className="text-[var(--text-primary)]">Muhammad Ainul Fuady</strong>{' '}
          {t.about.creatorAfterName}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
          <a
            href="https://github.com/muhammadainulfuady"
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline w-full sm:w-auto"
          >
            <Button
              variant="primary"
              size="sm"
              leftIcon="bxl-github"
              className="w-full sm:w-auto"
            >
              {t.about.githubButton}
            </Button>
          </a>
          <Link to="/privacy" className="no-underline w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              leftIcon="bx-shield-quarter"
              className="w-full sm:w-auto"
            >
              {t.about.privacyButton}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
