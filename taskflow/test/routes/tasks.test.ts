import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { testApp } from '../support/test-app.js';

let app: FastifyInstance;

beforeEach(() => {
  app = testApp();
});

afterEach(async () => {
  await app.close();
});

const create = (body: Record<string, unknown>) => app.inject({ method: 'POST', url: '/tasks', payload: body });

describe('GET /health', () => {
  it('answers ok', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
  });
});

describe('POST /tasks', () => {
  it('creates a task with defaults', async () => {
    const res = await create({ title: 'Write the README' });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      title: 'Write the README',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: null,
    });
  });

  it('rejects a task without a title', async () => {
    const res = await create({ description: 'no title' });
    expect(res.statusCode).toBe(400);
  });

  it('rejects an unknown status', async () => {
    const res = await create({ title: 'x', status: 'blocked' });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /tasks', () => {
  it('lists tasks and filters by status and priority', async () => {
    await create({ title: 'a', status: 'done', priority: 'high' });
    await create({ title: 'b', status: 'todo', priority: 'high' });
    await create({ title: 'c', status: 'todo', priority: 'low' });

    const all = await app.inject({ method: 'GET', url: '/tasks' });
    expect(all.statusCode).toBe(200);
    expect(all.json().items).toHaveLength(3);
    expect(all.json().total).toBe(3);

    const todoHigh = await app.inject({ method: 'GET', url: '/tasks?status=todo&priority=high' });
    expect(todoHigh.json().items.map((t: { title: string }) => t.title)).toEqual(['b']);
    expect(todoHigh.json().total).toBe(1);
  });

  const titles = async (url: string) =>
    (await app.inject({ method: 'GET', url })).json().items.map((t: { title: string }) => t.title);

  it('searches the title with q, case-insensitive', async () => {
    await create({ title: 'Write the REPORT' });
    await create({ title: 'Quarterly report' });
    await create({ title: 'Call the client', description: 'about the report' });

    expect(await titles('/tasks?q=report')).toEqual(['Write the REPORT', 'Quarterly report']);
    expect(await titles('/tasks?q=RePoRt')).toEqual(['Write the REPORT', 'Quarterly report']);
  });

  it('combines q with status', async () => {
    await create({ title: 'Draft report', status: 'todo' });
    await create({ title: 'Final report', status: 'done' });
    await create({ title: 'Call the client', status: 'done' });

    expect(await titles('/tasks?q=report&status=done')).toEqual(['Final report']);
  });

  it('treats % in q as an ordinary character', async () => {
    await create({ title: '100% done' });
    await create({ title: 'Half done' });

    expect(await titles('/tasks?q=%25')).toEqual(['100% done']);
  });

  it('rejects an empty q', async () => {
    const res = await app.inject({ method: 'GET', url: '/tasks?q=' });
    expect(res.statusCode).toBe(400);
  });
});

describe('GET /tasks sorting', () => {
  it('sorts by title', async () => {
    await create({ title: 'b' });
    await create({ title: 'a' });

    const res = await app.inject({ method: 'GET', url: '/tasks?sort=title' });
    expect(res.json().items.map((t: { title: string }) => t.title)).toEqual(['a', 'b']);
  });
});

describe('GET /tasks pagination', () => {
  const createMany = async (count: number, body: Record<string, unknown> = {}) => {
    for (let i = 1; i <= count; i++) await create({ title: `task ${i}`, ...body });
  };

  const page = async (url: string) => {
    const res = await app.inject({ method: 'GET', url });
    const body = res.json() as { items: { title: string }[]; total: number; limit: number; offset: number };
    return { ...body, titles: body.items.map((t) => t.title) };
  };

  it('returns the first 20 tasks by default', async () => {
    await createMany(25);

    const res = await page('/tasks');
    expect(res.items).toHaveLength(20);
    expect(res.titles[0]).toBe('task 1');
    expect(res.titles[19]).toBe('task 20');
    expect(res).toMatchObject({ total: 25, limit: 20, offset: 0 });
  });

  it('returns the page selected by limit and offset', async () => {
    await createMany(5);

    const res = await page('/tasks?limit=2&offset=1');
    expect(res.titles).toEqual(['task 2', 'task 3']);
    expect(res).toMatchObject({ total: 5, limit: 2, offset: 1 });
  });

  it('returns a short last page', async () => {
    await createMany(5);

    const res = await page('/tasks?limit=2&offset=4');
    expect(res.titles).toEqual(['task 5']);
    expect(res.total).toBe(5);
  });

  it('returns no items when offset is past the end, with the total unchanged', async () => {
    await createMany(3);

    const res = await page('/tasks?offset=10');
    expect(res.items).toEqual([]);
    expect(res).toMatchObject({ total: 3, limit: 20, offset: 10 });
  });

  it('returns an empty page when there are no tasks', async () => {
    expect(await page('/tasks')).toMatchObject({ items: [], total: 0, limit: 20, offset: 0 });
  });

  it('counts the tasks matching status, priority and q in total, not the page', async () => {
    await createMany(3, { status: 'todo', priority: 'high' });
    await createMany(2, { status: 'done', priority: 'high' });
    await create({ title: 'other', status: 'todo', priority: 'low' });

    expect(await page('/tasks?status=todo&limit=1')).toMatchObject({ titles: ['task 1'], total: 4 });
    expect(await page('/tasks?status=todo&priority=high&limit=1&offset=2')).toMatchObject({
      titles: ['task 3'],
      total: 3,
    });
    expect(await page('/tasks?q=task&limit=2')).toMatchObject({ titles: ['task 1', 'task 2'], total: 5 });
  });

  it('counts only the overdue tasks in total when overdue=true', async () => {
    await create({ title: 'late 1', dueDate: '2027-03-01' });
    await create({ title: 'later', dueDate: '2027-04-01' });
    await create({ title: 'late 2', dueDate: '2027-03-10' });
    await create({ title: 'late 3', dueDate: '2027-03-14' });

    expect(await page('/tasks?overdue=true&limit=1&offset=1')).toMatchObject({ titles: ['late 2'], total: 3 });
    expect(await page('/tasks?overdue=false&limit=1')).toMatchObject({ titles: ['later'], total: 1 });
  });

  it('accepts the bounds limit=1 and limit=100', async () => {
    await createMany(2);

    expect(await page('/tasks?limit=1')).toMatchObject({ titles: ['task 1'], total: 2, limit: 1 });
    expect(await page('/tasks?limit=100')).toMatchObject({ titles: ['task 1', 'task 2'], total: 2, limit: 100 });
  });

  it.each(['limit=0', 'limit=101', 'limit=-1', 'limit=abc', 'limit=1.5', 'offset=-1', 'offset=abc', 'offset=1.5'])(
    'rejects %s',
    async (query) => {
      const res = await app.inject({ method: 'GET', url: `/tasks?${query}` });
      expect(res.statusCode).toBe(400);
    },
  );
});

describe('GET /tasks/:id, PATCH and DELETE', () => {
  it('reads, updates and deletes a task', async () => {
    const { id } = (await create({ title: 'Ship it' })).json();

    expect((await app.inject({ method: 'GET', url: `/tasks/${id}` })).json().title).toBe('Ship it');

    const patched = await app.inject({ method: 'PATCH', url: `/tasks/${id}`, payload: { status: 'done' } });
    expect(patched.statusCode).toBe(200);
    expect(patched.json().status).toBe('done');

    expect((await app.inject({ method: 'DELETE', url: `/tasks/${id}` })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: `/tasks/${id}` })).statusCode).toBe(404);
  });

  it('returns 404 for an unknown task', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/tasks/0b9f3c1e-2a4d-4c8e-9f10-1a2b3c4d5e6f',
      payload: { title: 'x' },
    });
    expect(res.statusCode).toBe(404);
  });

  it('rejects an empty update', async () => {
    const { id } = (await create({ title: 'x' })).json();
    const res = await app.inject({ method: 'PATCH', url: `/tasks/${id}`, payload: {} });
    expect(res.statusCode).toBe(400);
  });
});
