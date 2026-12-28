import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout';
import { ThemeProvider } from './context/ThemeContext';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { ComponentShowcasePage } from './pages/ComponentShowcasePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ToolPlaceholderPage } from './pages/ToolPlaceholderPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Standalone UI Component Kit preview (tanpa AppShell penuh agar fokus review komponen) */}
      <Route path="/" element={<ComponentShowcasePage />} />

      {/* Preview halaman dengan AppShell tetap tersedia */}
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
