import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Skeleton } from './components/ui';
import { ThemeProvider } from './context/ThemeContext';
import { TOOLS_CATALOG } from './data/toolsCatalog';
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
        {/* Design System Playground terpisah dengan sub-rute (/design-system/:id) */}
        <Route path="/design-system" element={<ComponentShowcasePage />} />
        <Route path="/design-system/:section" element={<ComponentShowcasePage />} />

        {/* Aplikasi utama KaryakuTools */}
        <Route
          path="/"
          element={
            <AppShell>
              <HomePage />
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
