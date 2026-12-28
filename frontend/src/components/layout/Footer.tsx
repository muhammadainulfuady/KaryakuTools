import { Link } from 'react-router-dom';
import { CONVERTER_TOOLS, DOWNLOADER_TOOLS } from '../../data/toolsCatalog';
import { useLanguage } from '../../i18n';

export function Footer() {
  const { t, pick } = useLanguage();

  return (
    <footer className="mt-14 border-t-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-9 pb-6 space-y-8">
        {/* Main multi-column footer grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[1.0625rem] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] no-underline"
            >
              <span
                aria-hidden="true"
                style={{ boxShadow: 'var(--shadow-control-sm)' }}
                className="inline-flex items-center justify-center w-8 h-8 rounded-[9px] border-2 border-[var(--ink-border)] bg-[#2563eb] text-[#ffffff] text-[0.9rem] font-extrabold"
              >
                K
              </span>
              <span>KaryakuTools</span>
            </Link>

            <p className="text-[0.875rem] text-[var(--text-secondary)] text-justify leading-relaxed m-0 max-w-sm">
              {t.footer.tagline}
            </p>

            <div className="pt-0.5">
              <a
                href="https://github.com/muhammadainulfuady/KaryakuTools"
                target="_blank"
                rel="noreferrer"
                className="kt-btn kt-btn-outline inline-flex items-center gap-2 min-h-11 px-3.5 text-[0.8125rem] font-bold text-[var(--text-primary)] no-underline"
              >
                <i className="bx bxl-github text-[1.15rem]" aria-hidden="true" />
                <span>{t.footer.github}</span>
              </a>
            </div>
          </div>

          {/* Downloader column */}
          <div className="lg:col-span-2 space-y-2.5">
            <h2 className="text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
              {t.footer.downloaderHeading}
            </h2>
            <ul className="list-none p-0 m-0 space-y-1">
              {DOWNLOADER_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.path}
                    className="inline-flex items-center min-h-9 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                  >
                    {pick(tool.shortName)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Converter & Tools column (2 compact sub-columns = 3 balanced rows) */}
          <div className="lg:col-span-4 space-y-2.5">
            <h2 className="text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
              {t.footer.converterHeading}
            </h2>
            <ul className="list-none p-0 m-0 grid grid-cols-2 gap-x-4 gap-y-1">
              {CONVERTER_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={tool.path}
                    className="inline-flex items-center min-h-9 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                  >
                    {pick(tool.shortName)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Project / Info column */}
          <div className="lg:col-span-2 space-y-2.5">
            <h2 className="text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
              {t.footer.infoHeading}
            </h2>
            <ul className="list-none p-0 m-0 space-y-1">
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center min-h-9 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                >
                  {t.footer.allTools}
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="inline-flex items-center min-h-9 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                >
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="inline-flex items-center min-h-9 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                >
                  {t.nav.privacy}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-5 border-t-2 border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[0.8125rem] text-[var(--text-muted)]">
          <p className="m-0 font-semibold text-[var(--text-secondary)]">
            {t.footer.copyright}
          </p>
          <p className="m-0 font-medium">{t.footer.openSourceNote}</p>
        </div>
      </div>
    </footer>
  );
}
