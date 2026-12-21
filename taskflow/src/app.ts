import Fastify, { type FastifyServerOptions } from 'fastify';
import type { TaskRepository } from './repositories/task-repository.js';
import { healthRoutes } from './routes/health.routes.js';
import { taskRoutes } from './routes/tasks/task.routes.js';
import { webRoutes } from './routes/web.routes.js';

export interface AppOptions extends FastifyServerOptions {
  repo: TaskRepository;
  now?: () => Date;
}

/** Builds the Fastify app. Storage and clock are injected, so tests can replace them. */
export function buildApp({ repo, now, ...fastifyOptions }: AppOptions) {
  const app = Fastify(fastifyOptions);
  app.register(healthRoutes);
  app.register(taskRoutes, { repo, now });
  app.register(webRoutes);
  return app;
}
