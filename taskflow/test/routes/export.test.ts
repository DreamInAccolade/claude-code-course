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
const exportCsv = (query = '') => app.inject({ method: 'GET', url: `/tasks/export.csv${query}` });

describe('GET /tasks/export.csv', () => {
  it('downloads tasks.csv, with only a header when there are no tasks', async () => {
    const res = await exportCsv();
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(res.headers['content-disposition']).toBe('attachment; filename="tasks.csv"');
    expect(res.body).toBe('id,title,status,priority,dueDate,createdAt\r\n');
  });

  it('quotes commas, quotes and line breaks', async () => {
    await create({ title: 'Call "Bob",\nthen write' });
    expect((await exportCsv()).body).toContain(',"Call ""Bob"",\nthen write",todo,');
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)'])('does not let %s run as a formula', async (title) => {
    await create({ title });
    expect((await exportCsv()).body).toContain(`,'${title},todo,`);
  });

  it('applies the filters, and rejects an unknown status', async () => {
    await create({ title: 'open' });
    await create({ title: 'closed', status: 'done' });
    const { body } = await exportCsv('?status=done');
    expect(body).toContain('closed');
    expect(body).not.toContain('open');
    expect((await exportCsv('?status=nope')).statusCode).toBe(400);
  });

  it('exports every task, without pagination', async () => {
    for (let i = 0; i < 120; i++) await create({ title: `task ${i}` });
    expect((await exportCsv()).body.trimEnd().split('\r\n')).toHaveLength(121);
  });
});
