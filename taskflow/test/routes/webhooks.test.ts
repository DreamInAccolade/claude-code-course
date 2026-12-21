import { setTimeout } from 'node:timers/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { MemoryTaskRepository } from '../../src/repositories/memory/memory-task-repository.js';
import { WebhookNotifier, type TaskNotifier } from '../../src/webhooks/webhook-notifier.js';
import { testApp } from '../support/test-app.js';

let app: FastifyInstance;

afterEach(async () => {
  await app.close();
});

function setup(notifier?: TaskNotifier, repo?: MemoryTaskRepository) {
  app = testApp(undefined, { notifier, repo });
  const create = async (body: Record<string, unknown>) => {
    const res = await app.inject({ method: 'POST', url: '/tasks', payload: body });
    return res.json<{ id: string }>().id;
  };
  const patch = (id: string, body: Record<string, unknown>) =>
    app.inject({ method: 'PATCH', url: `/tasks/${id}`, payload: body });
  return { create, patch };
}

/** Answers after a delay, like a database, so that concurrent requests really overlap. */
class SlowTaskRepository extends MemoryTaskRepository {
  override async get(id: string) {
    const result = await super.get(id);
    await setTimeout(20);
    return result;
  }

  override async update(...args: Parameters<MemoryTaskRepository['update']>) {
    const result = await super.update(...args);
    await setTimeout(20);
    return result;
  }
}

function fakeNotifier() {
  const taskCompleted = vi.fn<TaskNotifier['taskCompleted']>(async () => {});
  return { notifier: { taskCompleted } satisfies TaskNotifier, taskCompleted };
}

describe('PATCH /tasks/:id notifies when a task is completed', () => {
  it.each(['todo', 'in_progress'])('notifies once when a %s task becomes done', async (from) => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Ship it', status: from });

    const res = await patch(id, { status: 'done' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).toHaveBeenCalledTimes(1);
    expect(taskCompleted.mock.calls[0]?.[0]).toEqual(res.json());
  });

  it('passes the updated task when the title changes at the same time', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Old title' });

    const res = await patch(id, { status: 'done', title: 'New title' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).toHaveBeenCalledTimes(1);
    expect(taskCompleted.mock.calls[0]?.[0]).toEqual(res.json());
    expect(taskCompleted.mock.calls[0]?.[0]).toMatchObject({ title: 'New title', status: 'done' });
  });

  it('notifies twice when a task is done, reopened and done again', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Again' });

    await patch(id, { status: 'done' });
    await patch(id, { status: 'todo' });
    await patch(id, { status: 'done' });

    expect(taskCompleted).toHaveBeenCalledTimes(2);
  });

  it('notifies once when two requests complete the same task at the same time', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier, new SlowTaskRepository());
    const id = await create({ title: 'Double click' });

    const responses = await Promise.all([patch(id, { status: 'done' }), patch(id, { status: 'done' })]);

    expect(responses.map((res) => res.statusCode)).toEqual([200, 200]);
    expect(taskCompleted).toHaveBeenCalledTimes(1);
  });
});

describe('PATCH /tasks/:id does not notify', () => {
  it('for a task created as done', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create } = setup(notifier);
    await create({ title: 'Already done', status: 'done' });
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it('when a done task is saved as done again', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Done', status: 'done' });

    const res = await patch(id, { status: 'done' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it('when another field changes on a done task', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Done', status: 'done' });

    const res = await patch(id, { title: 'Renamed' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it('when another field changes on a todo task', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Todo' });

    const res = await patch(id, { title: 'Renamed', priority: 'high' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it('when the task moves to in_progress', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Todo' });

    const res = await patch(id, { status: 'in_progress' });

    expect(res.statusCode).toBe(200);
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it('for an unknown task', async () => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { patch } = setup(notifier);

    const res = await patch('8f14e45f-ceea-4e67-a1b2-3c4d5e6f7a8b', { status: 'done' });

    expect(res.statusCode).toBe(404);
    expect(taskCompleted).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown status', { status: 'blocked' }],
    ['an invalid field value', { status: 'done', priority: 'urgent' }],
  ])('for a request with %s', async (_name, body) => {
    const { notifier, taskCompleted } = fakeNotifier();
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Todo' });

    const res = await patch(id, body);

    expect(res.statusCode).toBe(400);
    expect(taskCompleted).not.toHaveBeenCalled();
  });
});

describe('PATCH /tasks/:id and the notifier', () => {
  it('answers 200 while the notification never settles', async () => {
    const taskCompleted = vi.fn(() => new Promise<void>(() => {}));
    const { create, patch } = setup({ taskCompleted });
    const id = await create({ title: 'Slow receiver' });

    const res = await patch(id, { status: 'done' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'done' });
    expect(taskCompleted).toHaveBeenCalledTimes(1);
  });

  it('answers 200 when the real notifier cannot reach the receiver', async () => {
    const failingFetch = vi.fn<typeof fetch>(async () => {
      throw new TypeError('fetch failed');
    });
    const notifier = new WebhookNotifier({
      urls: ['https://hooks.example.test/in/abc'],
      secret: 'test-secret',
      fetch: failingFetch,
    });
    const { create, patch } = setup(notifier);
    const id = await create({ title: 'Unreachable receiver' });

    const res = await patch(id, { status: 'done' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'done' });
    expect(failingFetch).toHaveBeenCalledTimes(1);
  });

  it('answers 200 without a notifier', async () => {
    const { create, patch } = setup();
    const id = await create({ title: 'No webhooks' });

    const res = await patch(id, { status: 'done' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'done' });
  });
});
