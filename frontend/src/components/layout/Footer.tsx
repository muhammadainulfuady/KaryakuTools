import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[0.8125rem] text-[var(--text-muted)]">
        <p className="m-0">
          KaryakuTools. Open-source, gratis, tanpa login, dan mengutamakan pemrosesan lokal di browser.
        </p>
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-medium"
          >
            Katalog UI
          </Link>
          <Link
            to="/privacy"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-medium"
          >
            Kebijakan Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
