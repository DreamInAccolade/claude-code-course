import type { FastifyPluginAsync } from 'fastify';
import { PAGE_HTML } from '../web/page.js';

/** Serves the TaskFlow board at / */
export const webRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async (_request, reply) => reply.type('text/html; charset=utf-8').send(PAGE_HTML));
};
