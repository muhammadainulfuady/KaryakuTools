import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { LanguageProvider } from '../i18n';

function renderRoute(path: string) {
  return render(
    <LanguageProvider initialLanguage="id">
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </LanguageProvider>,
  );
}

describe('Integrasi 9 Alat KaryakuTools & Zero-Upload Guard', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ShortUrlPage menolak javascript: URL di klien lalu berhasil membuat tautan pendek via API', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('/api/v1/short-urls/check/')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              code: 200,
              status: 'success',
              message: 'ok',
              data: {
                code: 'demo_link',
                normalizedCode: 'demo_link',
                available: true,
                reason: null,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            code: 201,
            status: 'success',
            message: 'created',
            data: {
              code: 'demo_link',
              normalizedCode: 'demo_link',
              shortUrl: 'http://localhost:3000/demo_link',
              originalUrl: 'https://example.com/panduan',
              isCustomAlias: true,
              createdAt: '2026-12-28T10:00:00.000Z',
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    });

    renderRoute('/short-url');

    const urlInput = screen.getByLabelText('Tautan panjang tujuan');
    await user.type(urlInput, 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Perpendek Tautan' }));

    expect(
      screen.getByText(/Tautan harus valid dan diawali dengan http:\/\/ atau https:\/\//i),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    await user.clear(urlInput);
    await user.type(urlInput, 'https://example.com/panduan');
    await user.type(screen.getByLabelText(/Nama pendek pilihan sendiri/i), 'demo_link');
    await user.click(screen.getByRole('button', { name: 'Perpendek Tautan' }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Tautan Pendek Siap Dipakai' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Buat QR Code/i })).toHaveAttribute(
      'href',
      '/qr-code?text=http%3A%2F%2Flocalhost%3A3000%2Fdemo_link',
    );
  });

  it('YouTubeDownloaderPage menolak domain salah dan menampilkan pilihan MP4 & MP3 dari API', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          code: 200,
          status: 'success',
          message: 'ok',
          data: {
            platform: 'youtube',
            title: 'Tutorial React 19 Lengkap',
            author: 'Karyaku Dev',
            durationSeconds: 185,
            thumbnailUrl: 'https://i.ytimg.com/vi/demo/hqdefault.jpg',
            formats: [
              {
                id: 'yt_1080',
                label: '1080p Full HD',
                qualityBadge: 'HD',
                type: 'video',
                ext: 'mp4',
                hasWatermark: false,
                resolution: '1920x1080',
                filesizeApproxBytes: 24_000_000,
                downloadToken: 'tok_video_123',
              },
              {
                id: 'yt_mp3_192',
                label: 'MP3 Audio (192 kbps)',
                qualityBadge: 'AUDIO',
                type: 'audio',
                ext: 'mp3',
                hasWatermark: false,
                resolution: null,
                filesizeApproxBytes: 4_500_000,
                downloadToken: 'tok_audio_456',
              },
            ],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    renderRoute('/youtube');

    const input = screen.getByLabelText('Tautan video YouTube');
    await user.type(input, 'https://www.tiktok.com/@user/video/123');
    await user.click(screen.getByRole('button', { name: 'Ambil Info Video' }));
    expect(screen.getByText(/bukan berasal dari YouTube/i)).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    await user.click(screen.getByRole('button', { name: 'Ambil Info Video' }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Tutorial React 19 Lengkap' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1080p Full HD')).toBeInTheDocument();
    expect(screen.getByText('MP3 Audio (192 kbps)')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Unduh MP4/i })).toHaveAttribute(
      'href',
      '/api/v1/downloader/download?token=tok_video_123',
    );
  });

  it('PasswordGenPage berjalan 100% di browser (0 fetch) dan mendukung mode batch 5 sandi', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    renderRoute('/password');

    expect(screen.getByText('100% Diproses di Browser')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Buat 5 Sekaligus' }));
    expect(
      screen.getByRole('heading', { level: 2, name: '5 Pilihan Kata Sandi Lainnya' }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('VideoToMp3Page, RemoveBgPage, dan UpscalerPage menampilkan lencana privasi & guard batas file tanpa memanggil server', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    renderRoute('/video-to-mp3');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Video ke MP3' }),
    ).toBeInTheDocument();
    expect(screen.getByText('100% Diproses di Browser')).toBeInTheDocument();
    expect(screen.getByText(/hingga 200 MB/i)).toBeInTheDocument();

    renderRoute('/remove-bg');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hapus Background Foto' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/hingga 15 MB/i)).toBeInTheDocument();

    // Uji keamanan FileDropzone: tolak file berekstensi terlarang (.exe) via drop/input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = new File(['MZ'], 'virus.exe', { type: 'application/x-msdownload' });
    await userEvent.upload(fileInput, badFile, { applyAccept: false });
    expect(screen.getByText(/Format file tidak didukung/i)).toBeInTheDocument();

    renderRoute('/upscale');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Perbesar Gambar HD/4K' }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/2048×2048 px/i)).toBeInTheDocument();
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
