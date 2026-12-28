import { AppError } from '../../errors/appError.js';

export type ReleaseSlotFn = () => void;

export interface ConcurrencySemaphore {
  readonly maxConcurrent: number;
  readonly activeCount: number;
  readonly availableSlots: number;
  tryAcquire(): ReleaseSlotFn | null;
  acquireOrThrow(): ReleaseSlotFn;
  run<T>(task: () => Promise<T>): Promise<T>;
}

/**
 * Concurrency semaphore non-blocking untuk membatasi jumlah proses download/merge
 * aktif secara bersamaan (MAX_CONCURRENT_DOWNLOADS) agar CPU/RAM server tidak jenuh.
 */
export function createConcurrencySemaphore(
  maxConcurrent: number,
): ConcurrencySemaphore {
  if (!Number.isInteger(maxConcurrent) || maxConcurrent < 1) {
    throw new Error('maxConcurrent harus bilangan bulat >= 1.');
  }

  let active = 0;

  function tryAcquire(): ReleaseSlotFn | null {
    if (active >= maxConcurrent) {
      return null;
    }

    active += 1;
    let released = false;

    // Release dibuat idempotent agar pemanggilan ganda di error/close handler tidak merusak counter
    return () => {
      if (released) {
        return;
      }
      released = true;
      active = Math.max(0, active - 1);
    };
  }

  function acquireOrThrow(): ReleaseSlotFn {
    const release = tryAcquire();
    if (!release) {
      throw new AppError(
        503,
        'SERVER_BUSY',
        'Server sedang memproses batas maksimum unduhan bersamaan. Silakan coba lagi beberapa detik lagi.',
      );
    }
    return release;
  }

  async function run<T>(task: () => Promise<T>): Promise<T> {
    const release = acquireOrThrow();
    try {
      return await task();
    } finally {
      release();
    }
  }

  return {
    get maxConcurrent() {
      return maxConcurrent;
    },
    get activeCount() {
      return active;
    },
    get availableSlots() {
      return Math.max(0, maxConcurrent - active);
    },
    tryAcquire,
    acquireOrThrow,
    run,
  };
}
