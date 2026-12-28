import { Hono } from 'hono';
import { sendSuccess } from '../../errors/appError.js';
import type { HealthData } from './health.service.js';

export interface HealthServiceLike {
  check(): Promise<HealthData>;
}

export function createHealthRouter(healthService: HealthServiceLike) {
  const router = new Hono();

  router.get('/', async (c) => {
    const health = await healthService.check();
    const isHealthy = health.database !== 'disconnected';

    return sendSuccess(
      c,
      health,
      isHealthy ? 'Service healthy' : 'Database disconnected',
      isHealthy ? 200 : 503,
    );
  });

  return router;
}
