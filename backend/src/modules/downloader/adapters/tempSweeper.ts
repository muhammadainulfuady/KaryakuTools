import { randomBytes } from 'node:crypto';
import { mkdir, readdir, stat, unlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export const DEFAULT_TEMP_DIR_NAME = 'karyakutools-dl';
export const DEFAULT_MAX_TEMP_AGE_MS = 5 * 60 * 1000; // 5 menit sesuai AGENTS.md Invariant #3
export const DEFAULT_SWEEP_INTERVAL_MS = 60 * 1000; // 60 detik sesuai ARCHITECTURE.md

export interface TempSweepResult {
  scanned: number;
  deleted: number;
  errors: number;
}

export interface TempSweeperOptions {
  baseDir?: string;
  maxAgeMs?: number;
  intervalMs?: number;
  now?: () => number;
  onSweepError?: (error: unknown) => void;
}

export interface TempSweeper {
  readonly baseDir: string;
  readonly isRunning: boolean;
  ensureDir(): Promise<void>;
  createTempFilePath(ext: string): Promise<string>;
  safeUnlink(filePath: string): Promise<boolean>;
  safeUnlinkStem?(filePath: string): Promise<number>;
  sweepOnce(nowMs?: number): Promise<TempSweepResult>;
  start(): void;
  stop(): void;
}

function isPathInsideDir(baseDir: string, candidatePath: string): boolean {
  const resolvedBase = path.resolve(baseDir);
  const resolvedCandidate = path.resolve(candidatePath);
  const relative = path.relative(resolvedBase, resolvedCandidate);
  return (
    relative.length > 0 &&
    !relative.startsWith('..') &&
    !path.isAbsolute(relative)
  );
}

function sanitizeTempExtension(ext: string): string {
  const cleaned = ext.replace(/^\.+/, '').toLowerCase();
  if (!/^[a-z0-9]{1,10}$/.test(cleaned)) {
    throw new Error(`Ekstensi file temporer tidak valid: "${ext}"`);
  }
  return cleaned;
}

function isNodeErrno(err: unknown, code: string): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === code
  );
}

/**
 * Mengelola direktori temporer terisolasi untuk merge ffmpeg (Zero-Disk-Retention):
 * - Nama file acak CSPRNG (`crypto.randomBytes`)
 * - Pembersihan paksa di blok `finally` (`safeUnlink`)
 * - Sweeper periodik yang menghapus sisa file berumur > 5 menit
 */
export function createTempSweeper(options: TempSweeperOptions = {}): TempSweeper {
  const baseDir = path.resolve(
    options.baseDir ?? path.join(os.tmpdir(), DEFAULT_TEMP_DIR_NAME),
  );
  const maxAgeMs = options.maxAgeMs ?? DEFAULT_MAX_TEMP_AGE_MS;
  const intervalMs = options.intervalMs ?? DEFAULT_SWEEP_INTERVAL_MS;
  const now = options.now ?? (() => Date.now());
  const onSweepError =
    options.onSweepError ??
    ((err: unknown) => {
      console.error('[temp-sweeper] sweep error:', err);
    });

  if (!Number.isFinite(maxAgeMs) || maxAgeMs <= 0) {
    throw new Error('maxAgeMs harus angka positif.');
  }
  if (!Number.isFinite(intervalMs) || intervalMs <= 0) {
    throw new Error('intervalMs harus angka positif.');
  }

  let timer: NodeJS.Timeout | null = null;

  async function ensureDir(): Promise<void> {
    await mkdir(baseDir, { recursive: true, mode: 0o700 });
  }

  async function createTempFilePath(ext: string): Promise<string> {
    const safeExt = sanitizeTempExtension(ext);
    await ensureDir();

    const randomName = `dl-${randomBytes(16).toString('hex')}.${safeExt}`;
    const fullPath = path.join(baseDir, randomName);

    if (!isPathInsideDir(baseDir, fullPath)) {
      throw new Error('Path file temporer keluar dari direktori isolasi.');
    }

    return fullPath;
  }

  async function safeUnlink(filePath: string): Promise<boolean> {
    if (!isPathInsideDir(baseDir, filePath)) {
      throw new Error('Menolak menghapus file di luar direktori temporer terisolasi.');
    }

    try {
      await unlink(filePath);
      return true;
    } catch (err) {
      if (isNodeErrno(err, 'ENOENT')) {
        return false;
      }
      throw err;
    }
  }

  async function safeUnlinkStem(filePath: string): Promise<number> {
    if (!isPathInsideDir(baseDir, filePath)) {
      throw new Error('Menolak menghapus file di luar direktori temporer terisolasi.');
    }

    const stem = path.basename(filePath, path.extname(filePath));
    if (!stem) return 0;

    let entries: string[];
    try {
      entries = await readdir(baseDir);
    } catch (err) {
      if (isNodeErrno(err, 'ENOENT')) {
        return 0;
      }
      throw err;
    }

    let deleted = 0;
    for (const entry of entries) {
      if (entry === stem || entry.startsWith(`${stem}.`)) {
        const candidate = path.join(baseDir, entry);
        if (await safeUnlink(candidate)) {
          deleted += 1;
        }
      }
    }
    return deleted;
  }

  async function sweepOnce(nowMs: number = now()): Promise<TempSweepResult> {
    const result: TempSweepResult = { scanned: 0, deleted: 0, errors: 0 };

    let entries: string[];
    try {
      entries = await readdir(baseDir);
    } catch (err) {
      if (isNodeErrno(err, 'ENOENT')) {
        return result;
      }
      throw err;
    }

    for (const entry of entries) {
      const fullPath = path.join(baseDir, entry);
      if (!isPathInsideDir(baseDir, fullPath)) {
        continue;
      }

      result.scanned += 1;

      try {
        const info = await stat(fullPath);
        if (!info.isFile()) {
          continue;
        }

        const ageMs = nowMs - info.mtimeMs;
        if (ageMs >= maxAgeMs) {
          await unlink(fullPath);
          result.deleted += 1;
        }
      } catch (err) {
        if (isNodeErrno(err, 'ENOENT')) {
          continue;
        }
        result.errors += 1;
      }
    }

    return result;
  }

  function start(): void {
    if (timer !== null) {
      return;
    }

    timer = setInterval(() => {
      void sweepOnce().catch(onSweepError);
    }, intervalMs);

    // .unref() memastikan timer background tidak menghambat proses keluar saat graceful shutdown / test
    timer.unref();
  }

  function stop(): void {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  return {
    baseDir,
    get isRunning() {
      return timer !== null;
    },
    ensureDir,
    createTempFilePath,
    safeUnlink,
    safeUnlinkStem,
    sweepOnce,
    start,
    stop,
  };
}
