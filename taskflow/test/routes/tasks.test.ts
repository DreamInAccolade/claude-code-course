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
    expect(all.json()).toHaveLength(3);

    const todoHigh = await app.inject({ method: 'GET', url: '/tasks?status=todo&priority=high' });
    expect(todoHigh.json().map((t: { title: string }) => t.title)).toEqual(['b']);
  });

  const titles = async (url: string) =>
    (await app.inject({ method: 'GET', url })).json().map((t: { title: string }) => t.title);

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
