import { describe, expect, it, vi } from 'vitest';
import {
  createCapCutFallbackAdapter,
  extractCapCutMediaFromHtml,
} from './capcut.adapter.js';

describe('capcut.adapter', () => {
  it('mengekstrak metadata & video URL resmi dari HTML CapCut dan mengabaikan domain asing', () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="Transisi Keren &amp; Halus" />
          <meta property="og:image" content="https://p16.capcutstatic.com/thumb.jpg" />
          <meta property="og:video" content="https://v16.capcutstatic.com/hd-video.mp4" />
        </head>
        <body>
          <script>
            window._DATA = {
              "video_url": "https:\\/\\/evil.com\\/ssrf.mp4",
              "play_url": "https:\\/\\/v19.byteoversea.com\\/sd-video.mp4"
            };
          </script>
        </body>
      </html>
    `;

    const metadata = extractCapCutMediaFromHtml(
      html,
      'https://www.capcut.com/t/Zs8abc/',
    );

    expect(metadata.title).toBe('Transisi Keren & Halus');
    expect(metadata.formats).toHaveLength(2);
    expect(metadata.formats[0]!.url).toBe('https://v16.capcutstatic.com/hd-video.mp4');
    expect(metadata.formats[1]!.url).toBe('https://v19.byteoversea.com/sd-video.mp4');
  });

  it('memblokir redirect SSRF menuju host internal atau domain asing', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, {
        status: 302,
        headers: { location: 'http://169.254.169.254/latest/meta-data/' },
      }),
    );

    const adapter = createCapCutFallbackAdapter({
      ffmpegBin: 'ffmpeg',
      fetchFn: fetchMock as unknown as typeof fetch,
    });

    await expect(
      adapter.inspect('capcut', 'https://www.capcut.com/t/Zs8abc/'),
    ).rejects.toMatchObject({
      statusCode: 502,
      errorCode: 'UPSTREAM_EXTRACTION_FAILED',
    });
  });
});
