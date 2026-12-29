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

describe('Integrasi 8 Alat KaryakuTools & Zero-Upload Guard', () => {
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
  }, 15_000);

  it('YouTubeDownloaderPage menolak domain salah, langsung mengunduh file saat tombol diklik, dan menampilkan error ramah jika server 503', async () => {
    const user = userEvent.setup();
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const createUrlMock = vi.fn().mockReturnValue('blob:http://localhost/yt-clip');
    URL.createObjectURL = createUrlMock;
    URL.revokeObjectURL = vi.fn();

    try {
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(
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
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              code: 401,
              status: 'error',
              errorCode: 'INVALID_OR_EXPIRED_TOKEN',
              message: 'Token expired',
            }),
            { status: 401, headers: { 'Content-Type': 'application/json' } },
          ),
        )
        .mockResolvedValueOnce(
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
                    downloadToken: 'tok_video_fresh_789',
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
        )
        .mockResolvedValueOnce(
          new Response(new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]), {
            status: 200,
            headers: {
              'Content-Type': 'video/mp4',
              'Content-Disposition': 'attachment; filename="Tutorial_React_19_Lengkap.mp4"',
            },
          }),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              code: 503,
              status: 'error',
              errorCode: 'DOWNLOADER_ENGINE_UNAVAILABLE',
              message: 'ffmpeg tidak tersedia',
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } },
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

      // Klik Unduh MP4 saat token kedaluwarsa (401) harus otomatis refresh token lalu langsung mengunduh file
      await user.click(screen.getByRole('button', { name: /Unduh MP4/i }));
      await waitFor(() => {
        expect(clickSpy).toHaveBeenCalledTimes(1);
      });
      expect(createUrlMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/downloader/download?token=tok_video_123',
        expect.objectContaining({ method: 'GET' }),
      );
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/v1/downloader/download?token=tok_video_fresh_789',
        expect.objectContaining({ method: 'GET' }),
      );

      // Klik Unduh MP3 ketika server 503 harus menampilkan Alert ramah tanpa meninggalkan halaman
      await user.click(screen.getByRole('button', { name: /Unduh MP3/i }));
      expect(
        await screen.findByText(/Layanan pengunduh video belum aktif di server saat ini/i),
      ).toBeInTheDocument();
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  }, 15_000);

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

  it('VideoToMp3Page dan RemoveBgPage menampilkan lencana privasi & guard batas file tanpa memanggil server', async () => {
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

    expect(fetchMock).not.toHaveBeenCalled();
  }, 15_000);
});
