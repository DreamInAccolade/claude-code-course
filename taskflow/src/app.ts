import Fastify, { type FastifyServerOptions } from 'fastify';
import type { TaskRepository } from './repositories/task-repository.js';
import { taskRoutes } from './routes/tasks.js';

export interface AppOptions extends FastifyServerOptions {
  repo: TaskRepository;
  now?: () => Date;
}

export function buildApp({ repo, now, ...fastifyOptions }: AppOptions) {
  const app = Fastify(fastifyOptions);
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(taskRoutes, { repo, now });
  return app;
}
