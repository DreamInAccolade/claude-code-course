import type { FastifyInstance } from 'fastify';
import { isNewlyDone } from '../../domain/completion.js';
import { isOverdue, today } from '../../domain/overdue.js';
import type { NewTask, TaskChanges, TaskFilter } from '../../domain/task.js';
import type { TaskRepository } from '../../repositories/task-repository.js';
import type { TaskNotifier } from '../../webhooks/webhook-notifier.js';
import { createBody, idParams, listQuery, updateBody } from './task.schemas.js';

export interface TaskRoutesOptions {
  repo: TaskRepository;
  now?: () => Date;
  notifier?: TaskNotifier;
}

interface ListQuery extends TaskFilter {
  overdue?: boolean;
  /** Always set: the schema supplies the defaults. */
  limit: number;
  offset: number;
}

const notFound = { error: 'Task not found' };

export async function taskRoutes(app: FastifyInstance, { repo, now = () => new Date(), notifier }: TaskRoutesOptions) {
  app.get<{ Querystring: ListQuery }>('/tasks', { schema: { querystring: listQuery } }, async (request) => {
    const { overdue, limit, offset, ...filter } = request.query;
    let tasks = await repo.list(filter);
    if (overdue !== undefined) {
      const date = today(now());
      tasks = tasks.filter((task) => isOverdue(task, date) === overdue);
    }
    // Paginated here, after the overdue filter, so total counts every matching task.
    return { items: tasks.slice(offset, offset + limit), total: tasks.length, limit, offset };
  });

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
      const { id } = request.params;
      // The previous status only matters when this update can complete the task.
      const previous = notifier && request.body.status === 'done' ? await repo.get(id) : undefined;
      const task = await repo.update(id, request.body);
      if (!task) return reply.code(404).send(notFound);
      // Not awaited: a slow receiver must not delay the answer.
      if (previous && isNewlyDone(previous, task)) void notifier?.taskCompleted(task, request.log);
      return task;
    },
  );

  app.delete<{ Params: { id: string } }>('/tasks/:id', { schema: { params: idParams } }, async (request, reply) => {
    const removed = await repo.remove(request.params.id);
    return removed ? reply.code(204).send() : reply.code(404).send(notFound);
  });
}
