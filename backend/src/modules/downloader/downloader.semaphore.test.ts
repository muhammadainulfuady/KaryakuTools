import { describe, expect, it } from 'vitest';
import { AppError } from '../../errors/appError.js';
import { createConcurrencySemaphore } from './downloader.semaphore.js';

describe('downloader.semaphore', () => {
  it('membatasi jumlah slot aktif dan melempar 503 SERVER_BUSY saat penuh', () => {
    const semaphore = createConcurrencySemaphore(2);
    expect(semaphore.maxConcurrent).toBe(2);
    expect(semaphore.activeCount).toBe(0);
    expect(semaphore.availableSlots).toBe(2);

    const release1 = semaphore.acquireOrThrow();
    const release2 = semaphore.acquireOrThrow();
    expect(semaphore.activeCount).toBe(2);
    expect(semaphore.availableSlots).toBe(0);
    expect(semaphore.tryAcquire()).toBeNull();

    try {
      semaphore.acquireOrThrow();
      expect.unreachable('Seharusnya melempar 503 SERVER_BUSY');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).statusCode).toBe(503);
      expect((err as AppError).errorCode).toBe('SERVER_BUSY');
    }

    release1();
    expect(semaphore.activeCount).toBe(1);
    expect(semaphore.availableSlots).toBe(1);

    // Pemanggilan release ganda bersifat idempotent dan tidak merusak counter
    release1();
    expect(semaphore.activeCount).toBe(1);

    const release3 = semaphore.acquireOrThrow();
    expect(semaphore.activeCount).toBe(2);

    release2();
    release3();
    expect(semaphore.activeCount).toBe(0);
    expect(semaphore.availableSlots).toBe(2);
  });

  it('helper run() selalu melepas slot meskipun task gagal (reject)', async () => {
    const semaphore = createConcurrencySemaphore(1);

    await expect(
      semaphore.run(async () => {
        expect(semaphore.activeCount).toBe(1);
        throw new Error('simulated failure');
      }),
    ).rejects.toThrow('simulated failure');

    expect(semaphore.activeCount).toBe(0);
    expect(semaphore.availableSlots).toBe(1);
  });

  it('menolak konfigurasi maxConcurrent tidak valid', () => {
    expect(() => createConcurrencySemaphore(0)).toThrow();
    expect(() => createConcurrencySemaphore(-2)).toThrow();
    expect(() => createConcurrencySemaphore(1.5)).toThrow();
  });
});
