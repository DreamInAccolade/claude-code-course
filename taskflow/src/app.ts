import Fastify, { type FastifyServerOptions } from 'fastify';
import type { TaskRepository } from './repositories/task-repository.js';
import { healthRoutes } from './routes/health.routes.js';
import { taskRoutes } from './routes/tasks/task.routes.js';
import { webRoutes } from './routes/web.routes.js';
import type { TaskNotifier } from './webhooks/webhook-notifier.js';

export interface AppOptions extends FastifyServerOptions {
  repo: TaskRepository;
  now?: () => Date;
  /** Told when a task becomes done. Without it, nobody is notified. */
  notifier?: TaskNotifier;
}

/** Builds the Fastify app. Storage, clock and notifier are injected, so tests can replace them. */
export function buildApp({ repo, now, notifier, ...fastifyOptions }: AppOptions) {
  const app = Fastify(fastifyOptions);
  app.register(healthRoutes);
  app.register(taskRoutes, { repo, now, notifier });
  app.register(webRoutes);
  return app;
}
