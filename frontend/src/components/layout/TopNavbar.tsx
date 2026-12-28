import type { RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { ThemeToggle } from './ThemeToggle';

export interface TopNavbarProps {
  isMobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}

export function TopNavbar({
  isMobileMenuOpen,
  onOpenMobileMenu,
  menuButtonRef,
}: TopNavbarProps) {
  const { pathname } = useLocation();
  const isPrivacyActive = pathname === '/privacy';

  return (
    <header className="sticky top-0 z-30 h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-surface)]">
      <div className="h-full max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onOpenMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-tool-drawer"
            aria-label="Buka menu navigasi"
            className="kt-btn kt-btn-outline lg:hidden inline-flex items-center gap-1.5 min-h-11 px-3 text-[0.875rem] font-bold"
          >
            <i className="bx bx-menu text-[1.25rem]" aria-hidden="true" />
            <span>Menu</span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2.5 min-h-11 px-1 text-[1.0625rem] font-extrabold tracking-[-0.02em] text-[var(--text-primary)] no-underline rounded-[var(--radius-sm)]"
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
        </div>

        <nav aria-label="Navigasi atas" className="flex items-center gap-2">
          <Link
            to="/design-system"
            className="hidden sm:inline-flex items-center gap-1.5 min-h-11 px-3 rounded-[var(--radius-control)] text-[0.875rem] font-bold no-underline text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors duration-150"
          >
            <i className="bx bx-palette text-[1.1rem]" aria-hidden="true" />
            <span>Design System</span>
          </Link>

          <Link
            to="/privacy"
            aria-current={isPrivacyActive ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 min-h-11 px-3 rounded-[var(--radius-control)] text-[0.875rem] font-bold no-underline transition-colors duration-150',
              isPrivacyActive
                ? 'kt-btn kt-btn-secondary'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
            )}
          >
            <i className="bx bx-shield-quarter text-[1.1rem]" aria-hidden="true" />
            <span>Privasi</span>
          </Link>

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
