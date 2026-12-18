import type { FastifyInstance } from 'fastify';
import { isOverdue, today } from '../overdue.js';
import type { TaskRepository } from '../repositories/task-repository.js';
import { TASK_PRIORITIES, TASK_STATUSES, type NewTask, type TaskChanges, type TaskFilter } from '../types.js';

const taskProperties = {
  title: { type: 'string', minLength: 1, maxLength: 200 },
  description: { type: 'string', maxLength: 5000 },
  status: { type: 'string', enum: [...TASK_STATUSES] },
  priority: { type: 'string', enum: [...TASK_PRIORITIES] },
  dueDate: { type: ['string', 'null'], format: 'date' },
} as const;

const idParams = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string', format: 'uuid' } },
} as const;

interface ListQuery extends TaskFilter {
  overdue?: boolean;
}

export async function taskRoutes(app: FastifyInstance, opts: { repo: TaskRepository; now?: () => Date }) {
  const { repo } = opts;
  const now = opts.now ?? (() => new Date());

  app.get<{ Querystring: ListQuery }>(
    '/tasks',
    {
      schema: {
        querystring: {
          type: 'object',
          additionalProperties: false,
          properties: {
            status: taskProperties.status,
            priority: taskProperties.priority,
            overdue: { type: 'boolean' },
          },
        },
      },
    },
    async (request) => {
      const { overdue, ...filter } = request.query;
      const tasks = await repo.list(filter);
      if (overdue === undefined) return tasks;
      const date = today(now());
      return tasks.filter((task) => isOverdue(task, date) === overdue);
    },
  );

  app.get<{ Params: { id: string } }>('/tasks/:id', { schema: { params: idParams } }, async (request, reply) => {
    const task = await repo.get(request.params.id);
    if (!task) return reply.code(404).send({ error: 'Task not found' });
    return task;
  });

  app.post<{ Body: NewTask }>(
    '/tasks',
    {
      schema: {
        body: { type: 'object', required: ['title'], additionalProperties: false, properties: taskProperties },
      },
    },
    async (request, reply) => {
      const task = await repo.create(request.body);
      return reply.code(201).send(task);
    },
  );

  app.patch<{ Params: { id: string }; Body: TaskChanges }>(
    '/tasks/:id',
    {
      schema: {
        params: idParams,
        body: { type: 'object', minProperties: 1, additionalProperties: false, properties: taskProperties },
      },
    },
    async (request, reply) => {
      const task = await repo.update(request.params.id, request.body);
      if (!task) return reply.code(404).send({ error: 'Task not found' });
      return task;
    },
  );

  app.delete<{ Params: { id: string } }>('/tasks/:id', { schema: { params: idParams } }, async (request, reply) => {
    const removed = await repo.remove(request.params.id);
    if (!removed) return reply.code(404).send({ error: 'Task not found' });
    return reply.code(204).send();
  });
}
