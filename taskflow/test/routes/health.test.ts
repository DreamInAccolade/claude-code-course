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

describe('GET /health', () => {
  it('returns a JSON body with only a status field', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(Object.keys(res.json())).toEqual(['status']);
  });

  it('does not depend on the clock', async () => {
    const other = testApp(new Date('2030-01-01T00:00:00Z'));
    try {
      const [a, b] = await Promise.all([
        app.inject({ method: 'GET', url: '/health' }),
        other.inject({ method: 'GET', url: '/health' }),
      ]);
      expect(a.json()).toEqual(b.json());
    } finally {
      await other.close();
    }
  });

  it('ignores query parameters', async () => {
    const res = await app.inject({ method: 'GET', url: '/health?verbose=true' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
  });

  it('answers HEAD without a body', async () => {
    const res = await app.inject({ method: 'HEAD', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toBe('');
  });

  it('is not available for POST', async () => {
    const res = await app.inject({ method: 'POST', url: '/health' });
    expect(res.statusCode).toBe(404);
  });
});
