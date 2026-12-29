import { describe, expect, it, vi } from 'vitest';
import {
  createCapCutFallbackAdapter,
  extractCapCutMediaFromHtml,
} from './capcut.adapter.js';

describe('capcut.adapter', () => {
  it('mengekstrak metadata & memprioritaskan play_url bersih di atas og:video serta mengabaikan domain asing', () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="CapCut template: Transisi Keren &amp; Halus" />
          <meta property="og:image" content="https://p16.capcutstatic.com/thumb.jpg" />
          <meta property="og:video" content="https://v16-vod.capcutvod.com/og-preview.mp4?watermark=1" />
        </head>
        <body>
          <script>
            window._DATA = {
              "video_url": "https:\\/\\/evil.com\\/ssrf.mp4",
              "play_url": "https:\\/\\/v19-vod.capcutvod.com\\/clean-hd.mp4"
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
    expect(metadata.formats[0]!.url).toBe('https://v19-vod.capcutvod.com/clean-hd.mp4');
    expect(metadata.formats[0]!.hasWatermarkHint).toBe(false);
    expect(metadata.formats[1]!.url).toBe('https://v16-vod.capcutvod.com/og-preview.mp4?watermark=1');
    expect(metadata.formats[1]!.hasWatermarkHint).toBe(true);
  });

  it('mengekstrak videoUrl milik template utama dan tidak tertukar dengan recommendList', () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="CapCut template: Aestetic" />
          <meta property="og:url" content="https://www.capcut.com/template-detail/Aestetic/7713185463724494132" />
          <meta property="og:video:url" content="https://v16-vod.capcutvod.com/real-video.mp4" />
        </head>
        <body>
          <script>
            window._ROUTER = {
              "templateId":"7713185463724494132",
              "query":{"platform":"copy_link"},
              "recommendList":[{
                "templateId":"7304640735897259265",
                "title":"november dump 2023",
                "author":{"name":"Wrong Author"},
                "videoUrl":"https:\\/\\/v19-vod.capcutvod.com\\/wrong-recommended.mp4"
              }],
              "detail":{
                "templateId":"7713185463724494132",
                "videoUrl":"https:\\/\\/v16-vod.capcutvod.com\\/real-video.mp4",
                "videoWidth":720,
                "videoHeight":1280,
                "templateDuration":15000,
                "author":{"name":"Real Creator"}
              }
            };
          </script>
        </body>
      </html>
    `;

    const metadata = extractCapCutMediaFromHtml(
      html,
      'https://www.capcut.com/tv2/ZSt6WaCke/',
      'https://www.capcut.com/template-detail/7713185463724494132',
    );

    expect(metadata.title).toBe('Aestetic');
    expect(metadata.author).toBe('Real Creator');
    expect(metadata.durationSeconds).toBe(15);
    expect(metadata.formats).toHaveLength(1);
    expect(metadata.formats[0]!.url).toBe('https://v16-vod.capcutvod.com/real-video.mp4');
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
