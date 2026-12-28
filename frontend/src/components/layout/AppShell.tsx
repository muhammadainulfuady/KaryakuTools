import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { TopNavbar } from './TopNavbar';

export interface AppShellProps {
  children: ReactNode;
}

/**
 * Kerangka Landing Page penuh tanpa sidebar kiri:
 * TopNavbar sticky + konten terpusat lega + Footer ringkas.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <TopNavbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 sm:py-10 focus:outline-none"
      >
        {children}
      </main>

      <Footer />
    </div>
  );
}
