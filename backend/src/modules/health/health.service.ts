import { spawn } from 'node:child_process';

export interface BinaryStatus {
  available: boolean;
  version: string | null;
}

export type DatabaseHealthState = 'connected' | 'disconnected' | 'not_configured';

export interface HealthData {
  service: string;
  uptimeSeconds: number;
  database: DatabaseHealthState;
  engines: {
    ytDlp: BinaryStatus;
    ffmpeg: BinaryStatus;
  };
}

export type BinaryProbeFn = (binary: string, versionArg: string) => Promise<BinaryStatus>;

export function probeBinary(binary: string, versionArg: string): Promise<BinaryStatus> {
  return new Promise((resolve) => {
    let stdout = '';
    let settled = false;

    const finish = (status: BinaryStatus) => {
      if (!settled) {
        settled = true;
        resolve(status);
      }
    };

    const child = spawn(binary, [versionArg], {
      shell: false,
      stdio: ['ignore', 'pipe', 'ignore'],
    });

    const timeout = setTimeout(() => {
      child.kill();
      finish({ available: false, version: null });
    }, 3000);

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    child.on('error', () => {
      clearTimeout(timeout);
      finish({ available: false, version: null });
    });

    child.on('close', (code) => {
      clearTimeout(timeout);
      if (code !== 0) {
        finish({ available: false, version: null });
        return;
      }

      const firstLine = stdout.split(/\r?\n/)[0]?.trim() ?? '';
      const cleanedVersion = firstLine.replace(/^ffmpeg version\s+/i, '').split(/\s+/)[0] ?? null;
      finish({
        available: true,
        version: cleanedVersion && cleanedVersion.length > 0 ? cleanedVersion : null,
      });
    });
  });
}

export interface HealthServiceOptions {
  ytDlpBin: string;
  ffmpegBin: string;
  getDatabaseStatus: () => DatabaseHealthState;
  probe?: BinaryProbeFn;
  getUptimeSeconds?: () => number;
}

export function createHealthService(options: HealthServiceOptions) {
  const probe = options.probe ?? probeBinary;
  const getUptimeSeconds = options.getUptimeSeconds ?? (() => Math.floor(process.uptime()));

  return {
    async check(): Promise<HealthData> {
      const [ytDlp, ffmpeg] = await Promise.all([
        probe(options.ytDlpBin, '--version'),
        probe(options.ffmpegBin, '-version'),
      ]);

      return {
        service: 'karyakutools-api',
        uptimeSeconds: getUptimeSeconds(),
        database: options.getDatabaseStatus(),
        engines: {
          ytDlp,
          ffmpeg,
        },
      };
    },
  };
}
