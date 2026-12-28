import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { ThemeToggle } from './ThemeToggle';

interface NavLinkItem {
  to: string;
  label: string;
  icon: string;
  matchPaths?: readonly string[];
}

const MAIN_NAV_LINKS: readonly NavLinkItem[] = [
  {
    to: '/downloader',
    label: 'Downloader',
    icon: 'bx-download',
    matchPaths: ['/downloader', '/youtube', '/tiktok', '/capcut'],
  },
  {
    to: '/converter',
    label: 'Converter',
    icon: 'bx-slider-alt',
    matchPaths: [
      '/converter',
      '/short-url',
      '/remove-bg',
      '/video-to-mp3',
      '/upscale',
      '/qr-code',
      '/password',
    ],
  },
  {
    to: '/about',
    label: 'Tentang',
    icon: 'bx-user-circle',
    matchPaths: ['/about'],
  },
  {
    to: '/privacy',
    label: 'Privasi',
    icon: 'bx-shield-quarter',
    matchPaths: ['/privacy'],
  },
];

export function TopNavbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        window.requestAnimationFrame(() => menuButtonRef.current?.focus());
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  function closeMobile() {
    setMobileOpen(false);
    window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  }

  function isActiveLink(item: NavLinkItem): boolean {
    if (pathname === item.to) return true;
    return Boolean(item.matchPaths?.includes(pathname));
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 min-h-11 px-1 text-[1.1rem] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] no-underline rounded-[var(--radius-sm)] shrink-0"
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

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1.5"
          >
            {MAIN_NAV_LINKS.map((item) => {
              const active = isActiveLink(item);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-[var(--radius-control)] text-[0.875rem] font-bold no-underline transition-all duration-100',
                    active
                      ? 'kt-btn kt-btn-primary'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border-2 border-transparent',
                  )}
                >
                  <i className={cn('bx text-[1.1rem]', item.icon)} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-sheet"
              aria-label="Buka menu navigasi"
              className="kt-btn kt-btn-outline md:hidden inline-flex items-center gap-1.5 min-h-11 px-3 text-[0.875rem] font-bold"
            >
              <i className="bx bx-menu text-[1.25rem]" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi KaryakuTools"
          className="fixed inset-0 z-50 md:hidden flex justify-end"
        >
          <div
            aria-hidden="true"
            onClick={closeMobile}
            className="fixed inset-0 bg-[#0f172a]/55"
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[var(--bg-surface)] border-l-2 border-[var(--ink-border)] p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border-default)]">
              <span className="text-[1rem] font-extrabold text-[var(--text-primary)]">
                Menu
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMobile}
                aria-label="Tutup menu navigasi"
                className="kt-btn kt-btn-outline inline-flex items-center gap-1 min-h-11 px-3 text-[0.875rem] font-bold"
              >
                <i className="bx bx-x text-[1.25rem]" aria-hidden="true" />
                <span>Tutup</span>
              </button>
            </div>

            <nav aria-label="Navigasi ponsel" className="flex flex-col gap-2">
              <Link
                to="/"
                onClick={closeMobile}
                aria-current={pathname === '/' ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-2.5 min-h-11 px-3.5 rounded-[var(--radius-control)] text-[0.9375rem] font-bold no-underline',
                  pathname === '/'
                    ? 'kt-btn kt-btn-primary'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                )}
              >
                <i className="bx bx-home-alt text-[1.15rem]" aria-hidden="true" />
                <span>Beranda</span>
              </Link>

              {MAIN_NAV_LINKS.map((item) => {
                const active = isActiveLink(item);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeMobile}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex items-center gap-2.5 min-h-11 px-3.5 rounded-[var(--radius-control)] text-[0.9375rem] font-bold no-underline',
                      active
                        ? 'kt-btn kt-btn-primary'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                    )}
                  >
                    <i className={cn('bx text-[1.15rem]', item.icon)} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
