import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { ThemeProvider } from './context/ThemeContext';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { ComponentShowcasePage } from './pages/ComponentShowcasePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ToolPlaceholderPage } from './pages/ToolPlaceholderPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Design System standalone terpisah dengan sub-rute (/design-system/card, /button, /form, /media) */}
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
