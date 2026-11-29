import type { HealthResponse } from '@imgalchemy/types';
import type { FastifyPluginAsync } from 'fastify';

import { VERSION } from '../version.ts';

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get<{ Reply: HealthResponse }>('/health', async () => ({ ok: true, version: VERSION }));
};
