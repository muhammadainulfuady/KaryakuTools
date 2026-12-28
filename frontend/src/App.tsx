import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { Skeleton } from './components/ui';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { LanguageProvider } from './i18n';
import { AboutPage } from './pages/AboutPage';
import { CapCutDownloaderPage } from './pages/CapCutDownloaderPage';
import { CategoryToolsPage } from './pages/CategoryToolsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PasswordGenPage } from './pages/PasswordGenPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ShortUrlPage } from './pages/ShortUrlPage';
import { TikTokDownloaderPage } from './pages/TikTokDownloaderPage';
import { YouTubeDownloaderPage } from './pages/YouTubeDownloaderPage';

const ComponentShowcasePage = lazy(() =>
  import('./pages/ComponentShowcasePage').then((mod) => ({
    default: mod.ComponentShowcasePage,
  })),
);

const QrCodePage = lazy(() =>
  import('./pages/QrCodePage').then((mod) => ({ default: mod.QrCodePage })),
);

const VideoToMp3Page = lazy(() =>
  import('./pages/VideoToMp3Page').then((mod) => ({ default: mod.VideoToMp3Page })),
);

const RemoveBgPage = lazy(() =>
  import('./pages/RemoveBgPage').then((mod) => ({ default: mod.RemoveBgPage })),
);

const UpscalerPage = lazy(() =>
  import('./pages/UpscalerPage').then((mod) => ({ default: mod.UpscalerPage })),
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

        {/* 9 Rute Alat Interaktif Langsung */}
        <Route
          path="/short-url"
          element={
            <AppShell>
              <ShortUrlPage />
            </AppShell>
          }
        />
        <Route
          path="/youtube"
          element={
            <AppShell>
              <YouTubeDownloaderPage />
            </AppShell>
          }
        />
        <Route
          path="/tiktok"
          element={
            <AppShell>
              <TikTokDownloaderPage />
            </AppShell>
          }
        />
        <Route
          path="/capcut"
          element={
            <AppShell>
              <CapCutDownloaderPage />
            </AppShell>
          }
        />
        <Route
          path="/password"
          element={
            <AppShell>
              <PasswordGenPage />
            </AppShell>
          }
        />
        <Route
          path="/qr-code"
          element={
            <AppShell>
              <QrCodePage />
            </AppShell>
          }
        />
        <Route
          path="/video-to-mp3"
          element={
            <AppShell>
              <VideoToMp3Page />
            </AppShell>
          }
        />
        <Route
          path="/remove-bg"
          element={
            <AppShell>
              <RemoveBgPage />
            </AppShell>
          }
        />
        <Route
          path="/upscale"
          element={
            <AppShell>
              <UpscalerPage />
            </AppShell>
          }
        />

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
    <LanguageProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
