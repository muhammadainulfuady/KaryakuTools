import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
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

describe('HomePage, Design System Playground, ThemeToggle, dan AppShell', () => {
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

  it('merender Design System di /design-system dengan sidebar komponen, Copy Code, dan Lanjut', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });

    renderApp('/design-system');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Button' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Kode Penggunaan (TSX)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Salin Kode' }));
    expect(screen.getByRole('button', { name: 'Tersalin' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Lanjut: Card/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Card' }),
    ).toBeInTheDocument();
  });

  it('pencarian komponen di /design-system memfilter daftar sidebar secara nyata', async () => {
    const user = userEvent.setup();
    renderApp('/design-system');

    const search = await screen.findByLabelText('Cari komponen');
    await user.type(search, 'Select');

    expect(screen.getByRole('button', { name: /Select/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /BeforeAfterSlider/i })).not.toBeInTheDocument();
  });

  it('toggle tema mengubah atribut data-theme antara light dan dark', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderApp('/design-system');

    const toggle = await screen.findByRole('button', { name: 'Ganti ke mode gelap' });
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
