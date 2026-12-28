import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-14 border-t-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[0.875rem] text-[var(--text-secondary)]">
        <p className="m-0 font-medium">{t.footer.tagline}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link
            to="/downloader"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-bold"
          >
            {t.nav.downloader}
          </Link>
          <Link
            to="/converter"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-bold"
          >
            {t.nav.converter}
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-bold"
          >
            {t.nav.about}
          </Link>
          <Link
            to="/privacy"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-bold"
          >
            {t.nav.privacy}
          </Link>
          <Link
            to="/design-system"
            className="inline-flex items-center min-h-11 text-[var(--text-muted)] hover:text-[var(--text-primary)] no-underline font-semibold"
          >
            {t.footer.designSystem}
          </Link>
        </div>
      </div>
    </footer>
  );
}
