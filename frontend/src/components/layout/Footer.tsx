import { Link } from 'react-router-dom';
import { DOWNLOADER_TOOLS, TOOLS_CATALOG } from '../../data/toolsCatalog';
import { useLanguage } from '../../i18n';

const MEDIA_TOOL_IDS = new Set(['remove-bg', 'video-to-mp3', 'upscale']);
const UTILITY_TOOL_IDS = new Set(['short-url', 'qr-code', 'password']);

const MEDIA_TOOLS = TOOLS_CATALOG.filter((tool) => MEDIA_TOOL_IDS.has(tool.id));
const UTILITY_TOOLS = TOOLS_CATALOG.filter((tool) => UTILITY_TOOL_IDS.has(tool.id));

export function Footer() {
  const { t, pick } = useLanguage();

  return (
    <footer className="mt-14 border-t-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-9 pb-6 space-y-8">
        {/* Main layout: Brand kiri + 4 kolom tautan simetris (masing-masing 3 item) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-start">
          {/* Brand column */}
          <div className="lg:col-span-4 flex flex-col sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start lg:justify-start gap-4 lg:gap-3">
            <div className="space-y-2.5 sm:max-w-md lg:max-w-xs">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 h-8 text-[1.0625rem] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] no-underline"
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

              <p className="text-[0.875rem] text-[var(--text-secondary)] text-justify leading-relaxed m-0">
                {t.footer.tagline}
              </p>
            </div>

            <div className="shrink-0 w-full sm:w-auto lg:pt-1">
              <a
                href="https://github.com/muhammadainulfuady/KaryakuTools"
                target="_blank"
                rel="noreferrer"
                className="kt-btn kt-btn-outline inline-flex items-center justify-center gap-2 min-h-10 px-3.5 w-full sm:w-auto text-[0.8125rem] font-bold text-[var(--text-primary)] no-underline"
              >
                <i className="bx bxl-github text-[1.1rem]" aria-hidden="true" />
                <span>{t.footer.github}</span>
              </a>
            </div>
          </div>

          {/* 4 symmetric link columns (2x2 di mobile, 4 sejajar di desktop) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-7">
            <div className="space-y-3">
              <h2 className="h-8 flex items-center text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
                {t.footer.downloaderHeading}
              </h2>
              <ul className="list-none p-0 m-0 space-y-2.5">
                {DOWNLOADER_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                    >
                      {pick(tool.shortName)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="h-8 flex items-center text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
                {t.footer.mediaHeading}
              </h2>
              <ul className="list-none p-0 m-0 space-y-2.5">
                {MEDIA_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                    >
                      {pick(tool.shortName)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="h-8 flex items-center text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
                {t.footer.utilitiesHeading}
              </h2>
              <ul className="list-none p-0 m-0 space-y-2.5">
                {UTILITY_TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      to={tool.path}
                      className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                    >
                      {pick(tool.shortName)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="h-8 flex items-center text-[0.8125rem] font-extrabold uppercase tracking-wider text-[var(--text-primary)] m-0">
                {t.footer.infoHeading}
              </h2>
              <ul className="list-none p-0 m-0 space-y-2.5">
                <li>
                  <Link
                    to="/"
                    className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                  >
                    {t.footer.allTools}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                  >
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="inline-block text-[0.875rem] font-medium leading-snug text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline transition-colors"
                  >
                    {t.nav.privacy}
                  </Link>
                </li>
              </ul>
            </div>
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
