import { access, mkdtemp, rm, utimes, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTempSweeper } from './tempSweeper.js';

describe('tempSweeper', () => {
  let sandboxDir = '';

  beforeEach(async () => {
    sandboxDir = await mkdtemp(path.join(os.tmpdir(), 'karyakutools-test-'));
  });

  afterEach(async () => {
    if (sandboxDir) {
      await rm(sandboxDir, { recursive: true, force: true });
    }
  });

  it('membuat path file temporer acak CSPRNG di dalam direktori isolasi', async () => {
    const baseDir = path.join(sandboxDir, 'dl');
    const sweeper = createTempSweeper({ baseDir });

    const file1 = await sweeper.createTempFilePath('mp4');
    const file2 = await sweeper.createTempFilePath('mp4');

    expect(path.dirname(file1)).toBe(path.resolve(baseDir));
    expect(path.basename(file1)).toMatch(/^dl-[a-f0-9]{32}\.mp4$/);
    expect(file1).not.toBe(file2);

    await expect(sweeper.createTempFilePath('../sh')).rejects.toThrow();
  });

  it('safeUnlink menghapus file dalam direktori isolasi, abaikan ENOENT, dan blokir path luar', async () => {
    const baseDir = path.join(sandboxDir, 'dl');
    const sweeper = createTempSweeper({ baseDir });

    const tempFile = await sweeper.createTempFilePath('mp4');
    await writeFile(tempFile, 'dummy-video-bytes');

    expect(await sweeper.safeUnlink(tempFile)).toBe(true);
    expect(await sweeper.safeUnlink(tempFile)).toBe(false); // ENOENT aman

    const outsideFile = path.join(sandboxDir, 'outside.txt');
    await writeFile(outsideFile, 'do-not-delete');

    await expect(sweeper.safeUnlink(outsideFile)).rejects.toThrow();
    await expect(access(outsideFile)).resolves.toBeUndefined();
  });

  it('sweepOnce menghapus hanya file berumur >= maxAgeMs dan mempertahankan file baru', async () => {
    const baseDir = path.join(sandboxDir, 'dl');
    const maxAgeMs = 5 * 60 * 1000;
    const nowMs = Date.now();
    const sweeper = createTempSweeper({
      baseDir,
      maxAgeMs,
      now: () => nowMs,
    });

    const staleFile = await sweeper.createTempFilePath('mp4');
    const freshFile = await sweeper.createTempFilePath('mp4');
    await writeFile(staleFile, 'stale');
    await writeFile(freshFile, 'fresh');

    // Set mtime staleFile ke 6 menit yang lalu, freshFile ke 1 menit yang lalu
    const sixMinAgo = new Date(nowMs - 6 * 60 * 1000);
    const oneMinAgo = new Date(nowMs - 60 * 1000);
    await utimes(staleFile, sixMinAgo, sixMinAgo);
    await utimes(freshFile, oneMinAgo, oneMinAgo);

    const summary = await sweeper.sweepOnce(nowMs);
    expect(summary).toEqual({ scanned: 2, deleted: 1, errors: 0 });

    await expect(access(staleFile)).rejects.toThrow();
    await expect(access(freshFile)).resolves.toBeUndefined();
  });

  it('sweepOnce aman jika direktori belum dibuat, dan start/stop bersifat idempotent', async () => {
    const missingDir = path.join(sandboxDir, 'does-not-exist');
    const sweeper = createTempSweeper({ baseDir: missingDir, intervalMs: 60_000 });

    expect(await sweeper.sweepOnce()).toEqual({ scanned: 0, deleted: 0, errors: 0 });
    expect(sweeper.isRunning).toBe(false);

    sweeper.start();
    sweeper.start(); // idempotent
    expect(sweeper.isRunning).toBe(true);

    sweeper.stop();
    sweeper.stop(); // idempotent
    expect(sweeper.isRunning).toBe(false);
  });
});
