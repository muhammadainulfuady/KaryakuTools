import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Skeleton } from './components/ui';
import { ThemeProvider } from './context/ThemeContext';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { AboutPage } from './pages/AboutPage';
import { CategoryToolsPage } from './pages/CategoryToolsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ToolPlaceholderPage } from './pages/ToolPlaceholderPage';

const ComponentShowcasePage = lazy(() =>
  import('./pages/ComponentShowcasePage').then((mod) => ({
    default: mod.ComponentShowcasePage,
  })),
);

function RouteLoadingFallback() {
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* Design System Playground terpisah (/design-system & /design-system/:section) */}
        <Route path="/design-system" element={<ComponentShowcasePage />} />
        <Route path="/design-system/:section" element={<ComponentShowcasePage />} />

        {/* Landing Page & Kategori Utama */}
        <Route
          path="/"
          element={
            <AppShell>
              <HomePage />
            </AppShell>
          }
        />
        <Route
          path="/downloader"
          element={
            <AppShell>
              <CategoryToolsPage category="downloader" />
            </AppShell>
          }
        />
        <Route
          path="/converter"
          element={
            <AppShell>
              <CategoryToolsPage category="converter" />
            </AppShell>
          }
        />
        <Route
          path="/about"
          element={
            <AppShell>
              <AboutPage />
            </AppShell>
          }
        />
        <Route
          path="/privacy"
          element={
            <AppShell>
              <PrivacyPage />
            </AppShell>
          }
        />

        {/* Rute langsung per alat (/youtube, /tiktok, /capcut, /short-url, dst.) */}
        {TOOLS_CATALOG.map((tool) => (
          <Route
            key={tool.id}
            path={tool.path}
            element={
              <AppShell>
                <ToolPlaceholderPage tool={tool} />
              </AppShell>
            }
          />
        ))}

        {/* Redirect kompatibilitas untuk rute lama /tools/* */}
        {TOOLS_CATALOG.map((tool) => (
          <Route
            key={`legacy-${tool.id}`}
            path={tool.legacyPath}
            element={<Navigate to={tool.path} replace />}
          />
        ))}

        <Route
          path="*"
          element={
            <AppShell>
              <NotFoundPage />
            </AppShell>
          }
        />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
