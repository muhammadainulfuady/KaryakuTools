import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-12 border-t border-[var(--border-default)] bg-[var(--bg-surface)]/80">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[0.8125rem] text-[var(--text-muted)]">
        <p className="m-0">
          KaryakuTools. Gratis, tanpa daftar akun, dan mengutamakan privasi Anda.
        </p>
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-medium"
          >
            Beranda
          </Link>
          <Link
            to="/design-system"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-medium"
          >
            Design System
          </Link>
          <Link
            to="/privacy"
            className="inline-flex items-center min-h-11 text-[var(--text-secondary)] hover:text-[var(--text-primary)] no-underline font-medium"
          >
            Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
