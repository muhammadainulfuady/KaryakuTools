import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../../App';
import { LanguageProvider, type Language } from '../../i18n';

function renderApp(initialPath = '/', initialLanguage: Language = 'id') {
  return render(
    <LanguageProvider initialLanguage={initialLanguage}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('Landing Page Bilingual (EN/ID), TopNavbar, Rute Alat, dan Design System', () => {
  it('menampilkan semua 7 alat dengan penjelasan singkat tanpa tag Tanpa Simpan File', async () => {
    const user = userEvent.setup();
    renderApp('/', 'id');

    expect(
      screen.getByRole('heading', { level: 1, name: '7 Alat Harian Gratis, Langsung Pakai' }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Cari alat')).not.toBeInTheDocument();
    expect(screen.queryByText('Tanpa Simpan File')).not.toBeInTheDocument();
    expect(
      screen.getByText(/Unduh video TikTok HD\/SD tanpa tanda air atau simpan audionya ke MP3/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Buka TikTok/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Unduh Video TikTok' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Cara Menggunakan TikTok/i)).toBeInTheDocument();
  });

  it('beralih bahasa antara Bahasa Indonesia dan English secara instan', async () => {
    const user = userEvent.setup();
    renderApp('/', 'id');

    expect(
      screen.getByRole('heading', { level: 1, name: '7 Alat Harian Gratis, Langsung Pakai' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(
      screen.getByRole('heading', { level: 1, name: '7 Free Daily Tools, Ready to Use' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Download TikTok videos in HD\/SD without watermark or save as MP3/i),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');

    await user.click(screen.getByRole('button', { name: 'Ganti ke Bahasa Indonesia' }));
    expect(
      screen.getByRole('heading', { level: 1, name: '7 Alat Harian Gratis, Langsung Pakai' }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('id');
  });

  it('navbar utama berpindah ke Downloader dan Tentang', async () => {
    const user = userEvent.setup();
    renderApp('/', 'id');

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
  });

  it('drawer menu mobile terbuka dan tertutup dengan Escape', async () => {
    const user = userEvent.setup();
    renderApp('/', 'id');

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

    renderApp('/design-system', 'id');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Button' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Salin Kode' }));
    expect(screen.getByRole('button', { name: 'Tersalin' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Lanjut: Card/i }));
    expect(screen.getByRole('heading', { level: 1, name: 'Card' })).toBeInTheDocument();
  });
});
