import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../../App';
import { ThemeProvider } from '../../context/ThemeContext';

function renderApp(initialPath = '/') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('AppShell, ThemeToggle, Sidebar, dan Katalog Komponen', () => {
  it('merender halaman katalog komponen dengan 1 heading h1 dan skip link', () => {
    renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Katalog Komponen UI' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Langsung ke konten utama' }),
    ).toHaveAttribute('href', '#main-content');
  });

  it('toggle tema mengubah atribut data-theme antara light dan dark', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderApp('/');

    const toggle = screen.getByRole('button', { name: 'Ganti ke mode gelap' });
    await user.click(toggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const toggleBack = screen.getByRole('button', { name: 'Ganti ke mode terang' });
    await user.click(toggleBack);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('drawer mobile terbuka dari tombol Menu dan tertutup dengan tombol Escape', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const menuBtn = screen.getByRole('button', { name: 'Buka menu navigasi' });
    await user.click(menuBtn);

    expect(
      screen.getByRole('dialog', { name: 'Navigasi alat KaryakuTools' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Navigasi alat KaryakuTools' }),
    ).not.toBeInTheDocument();
  });

  it('sidebar desktop dapat dilipat dengan aria-expanded dan navigasi ke /privacy berfungsi', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const collapseBtn = screen.getByRole('button', { name: 'Lipat sidebar' });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(collapseBtn);
    const expandBtn = screen.getByRole('button', { name: 'Perluas sidebar' });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(screen.getByRole('link', { name: 'Privasi' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Privasi & Cara Kerja' }),
    ).toBeInTheDocument();
  });
});
