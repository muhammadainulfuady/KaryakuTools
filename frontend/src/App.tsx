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
    <AppShell>
      <Routes>
        <Route path="/" element={<ComponentShowcasePage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        {TOOLS_CATALOG.map((tool) => (
          <Route
            key={tool.id}
            path={tool.path}
            element={<ToolPlaceholderPage tool={tool} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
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
