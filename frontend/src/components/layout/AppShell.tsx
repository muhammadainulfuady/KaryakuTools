import { useCallback, useRef, useState, type ReactNode } from 'react';
import { Footer } from './Footer';
import { ToolSidebar } from './ToolSidebar';
import { TopNavbar } from './TopNavbar';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleCloseMobile = useCallback(() => {
    setMobileMenuOpen(false);
    // Kembalikan fokus ke tombol Menu pemicu saat drawer ditutup (R-32)
    window.requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <TopNavbar
        isMobileMenuOpen={mobileMenuOpen}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        menuButtonRef={menuButtonRef}
      />

      <div className="flex flex-1 min-w-0 max-w-[1440px] w-full mx-auto">
        <ToolSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={handleCloseMobile}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 focus:outline-none"
          >
            {children}
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}
