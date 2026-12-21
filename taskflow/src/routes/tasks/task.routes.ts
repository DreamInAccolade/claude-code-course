import type { FastifyInstance } from 'fastify';
import { isOverdue, today } from '../../domain/overdue.js';
import type { NewTask, TaskChanges, TaskFilter } from '../../domain/task.js';
import { toCsv } from '../../domain/task-csv.js';
import type { TaskRepository } from '../../repositories/task-repository.js';
import { createBody, exportQuery, idParams, listQuery, updateBody } from './task.schemas.js';

export interface TaskRoutesOptions {
  repo: TaskRepository;
  now?: () => Date;
}

interface ExportQuery extends TaskFilter {
  overdue?: boolean;
}

interface ListQuery extends ExportQuery {
  /** Always set: the schema supplies the defaults. */
  limit: number;
  offset: number;
}

const notFound = { error: 'Task not found' };

export async function taskRoutes(app: FastifyInstance, { repo, now = () => new Date() }: TaskRoutesOptions) {
  async function findTasks({ overdue, ...filter }: ExportQuery) {
    const tasks = await repo.list(filter);
    if (overdue === undefined) return tasks;
    const date = today(now());
    return tasks.filter((task) => isOverdue(task, date) === overdue);
  }

  app.get<{ Querystring: ListQuery }>('/tasks', { schema: { querystring: listQuery } }, async (request) => {
    const { limit, offset, ...query } = request.query;
    const tasks = await findTasks(query);
    // Paginated here, after the overdue filter, so total counts every matching task.
    return { items: tasks.slice(offset, offset + limit), total: tasks.length, limit, offset };
  });

  app.get<{ Querystring: ExportQuery }>(
    '/tasks/export.csv',
    { schema: { querystring: exportQuery } },
    async (request, reply) =>
      reply
        .type('text/csv; charset=utf-8')
        .header('content-disposition', 'attachment; filename="tasks.csv"')
        .send(toCsv(await findTasks(request.query))),
  );

  app.get<{ Params: { id: string } }>('/tasks/:id', { schema: { params: idParams } }, async (request, reply) => {
    const task = await repo.get(request.params.id);
    return task ?? reply.code(404).send(notFound);
  });

  app.post<{ Body: NewTask }>('/tasks', { schema: { body: createBody } }, async (request, reply) => {
    const task = await repo.create(request.body);
    return reply.code(201).send(task);
  });

  app.patch<{ Params: { id: string }; Body: TaskChanges }>(
    '/tasks/:id',
    { schema: { params: idParams, body: updateBody } },
    async (request, reply) => {
      const task = await repo.update(request.params.id, request.body);
      return task ?? reply.code(404).send(notFound);
    },
  );

  app.delete<{ Params: { id: string } }>('/tasks/:id', { schema: { params: idParams } }, async (request, reply) => {
    const removed = await repo.remove(request.params.id);
    return removed ? reply.code(204).send() : reply.code(404).send(notFound);
  });
}
