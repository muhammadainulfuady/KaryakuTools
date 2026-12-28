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

describe('HomePage, Design System sub-routes, ThemeToggle, dan AppShell', () => {
  it('merender HomePage di / dengan pencarian nyata dan filter kategori', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Alat Harian Gratis, Langsung Pakai' }),
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Cari alat');
    await user.type(searchInput, 'TikTok');
    expect(screen.getByRole('heading', { level: 2, name: 'TikTok' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'QR Code' })).not.toBeInTheDocument();
  });

  it('merender Design System standalone di /design-system dengan navigasi sub-rute', async () => {
    const user = userEvent.setup();
    renderApp('/design-system');

    expect(
      screen.getByRole('heading', { level: 1, name: 'Design System KaryakuTools' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Lipat sidebar' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Card' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Card & Info Tooltip' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Button & Tombol Salin' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Lanjut: Button/i }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Button & Tombol Salin' }),
    ).toBeInTheDocument();
  });

  it('toggle tema mengubah atribut data-theme antara light dan dark', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderApp('/design-system');

    const toggle = screen.getByRole('button', { name: 'Ganti ke mode gelap' });
    await user.click(toggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const toggleBack = screen.getByRole('button', { name: 'Ganti ke mode terang' });
    await user.click(toggleBack);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('AppShell di / mendukung drawer mobile Escape dan lipat sidebar desktop', async () => {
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

    const collapseBtn = screen.getByRole('button', { name: 'Lipat sidebar' });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(collapseBtn);
    expect(screen.getByRole('button', { name: 'Perluas sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
