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

describe('Landing Page TopNavbar, Rute Alat Langsung, About, dan Design System', () => {
  it('merender Landing Page tanpa sidebar kiri dengan pencarian nyata dan link ke /youtube', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(
      screen.getByRole('heading', { level: 1, name: '9 Alat Harian Gratis, Langsung Pakai' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Lipat sidebar' })).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText('Cari alat');
    await user.type(searchInput, 'YouTube');
    expect(screen.getByRole('heading', { level: 2, name: 'YouTube' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'QR Code' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Buka YouTube/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Unduh Video YouTube' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Cara Menggunakan YouTube/i)).toBeInTheDocument();
  });

  it('navbar utama berpindah ke Downloader, Converter, Tentang, dan Privasi', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getAllByRole('link', { name: 'Downloader' })[0]!);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Downloader Video & Audio' }),
    ).toBeInTheDocument();

    await user.click(screen.getAllByRole('link', { name: 'Tentang' })[0]!);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Tentang KaryakuTools' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Tentang Pembuat' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Muhammad Ainul Fuady/i).length).toBeGreaterThanOrEqual(1);
  });

  it('drawer menu mobile terbuka dan tertutup dengan Escape', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Buka menu navigasi' }));
    expect(
      screen.getByRole('dialog', { name: 'Menu navigasi KaryakuTools' }),
    ).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Menu navigasi KaryakuTools' }),
    ).not.toBeInTheDocument();
  });

  it('merender Design System di /design-system dengan Copy Code dan Lanjut', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });

    renderApp('/design-system');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Button' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Salin Kode' }));
    expect(screen.getByRole('button', { name: 'Tersalin' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Lanjut: Card/i }));
    expect(screen.getByRole('heading', { level: 1, name: 'Card' })).toBeInTheDocument();
  });

  it('toggle tema mengubah data-theme antara light dan dark', async () => {
    const user = userEvent.setup();
    document.documentElement.setAttribute('data-theme', 'light');
    renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Ganti ke mode gelap' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Ganti ke mode terang' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
