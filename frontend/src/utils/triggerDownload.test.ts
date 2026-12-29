import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractFilenameFromContentDisposition,
  sanitizeFallbackFilename,
  triggerBlobDownload,
  triggerBrowserDownload,
} from './triggerDownload';

describe('triggerDownload helper', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mengekstrak nama file dari header Content-Disposition ASCII maupun UTF-8', () => {
    expect(
      extractFilenameFromContentDisposition('attachment; filename="Tutorial_React_19.mp4"'),
    ).toBe('Tutorial_React_19.mp4');
    expect(
      extractFilenameFromContentDisposition(
        "attachment; filename=\"fallback.mp3\"; filename*=UTF-8''Lagu%20Keren.mp3",
      ),
    ).toBe('Lagu Keren.mp3');
    expect(extractFilenameFromContentDisposition(null)).toBeNull();
  });

  it('membersihkan nama file fallback dengan aman', () => {
    expect(sanitizeFallbackFilename('Video / Keren: 2026!', 'mp4')).toBe('Video_Keren_2026.mp4');
    expect(sanitizeFallbackFilename('   ', 'mp3')).toBe('karyakutools-media.mp3');
  });

  it('memasang elemen <a> ke document.body, memanggil .click(), lalu menghapusnya', () => {
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    const appendSpy = vi.spyOn(document.body, 'appendChild');
    const removeSpy = vi.spyOn(document.body, 'removeChild');

    triggerBrowserDownload('blob:http://localhost/test', 'hasil.mp3');

    expect(appendSpy).toHaveBeenCalledTimes(1);
    const createdAnchor = appendSpy.mock.calls[0]?.[0] as HTMLAnchorElement;
    expect(createdAnchor.tagName).toBe('A');
    expect(createdAnchor.download).toBe('hasil.mp3');
    expect(createdAnchor.href).toBe('blob:http://localhost/test');
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(removeSpy).toHaveBeenCalledWith(createdAnchor);
  });

  it('membuat ObjectURL untuk Blob dan langsung memicu unduhan', () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const createUrlMock = vi.fn().mockReturnValue('blob:http://localhost/file-1');
    const revokeUrlMock = vi.fn();
    URL.createObjectURL = createUrlMock;
    URL.revokeObjectURL = revokeUrlMock;

    try {
      const clickSpy = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => {});

      triggerBlobDownload(new Blob(['hello'], { type: 'video/mp4' }), 'clip.mp4');

      expect(createUrlMock).toHaveBeenCalledTimes(1);
      expect(clickSpy).toHaveBeenCalledTimes(1);
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
