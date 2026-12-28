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
    <header className="sticky top-0 z-30 h-15 border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="h-full max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={onOpenMobileMenu}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-tool-drawer"
            aria-label="Buka menu navigasi"
            className="lg:hidden inline-flex items-center gap-1.5 min-h-11 px-3 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-[0.875rem] font-medium hover:bg-[var(--bg-subtle)]"
          >
            <i className="bx bx-menu text-[1.25rem]" aria-hidden="true" />
            <span>Menu</span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-11 px-1 text-[1.0625rem] font-bold tracking-[-0.02em] text-[var(--text-primary)] no-underline rounded-[var(--radius-sm)]"
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[var(--accent-on-primary)] text-[0.875rem] font-bold"
            >
              K
            </span>
            <span>KaryakuTools</span>
          </Link>
        </div>

        <nav aria-label="Navigasi atas" className="flex items-center gap-2">
          <Link
            to="/privacy"
            aria-current={isPrivacyActive ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 min-h-11 px-3 rounded-[var(--radius-md)] text-[0.875rem] font-medium no-underline transition-colors duration-150',
              isPrivacyActive
                ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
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
