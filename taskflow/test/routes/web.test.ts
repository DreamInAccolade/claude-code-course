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

describe('GET /', () => {
  it('serves the TaskFlow board as HTML', async () => {
    const res = await app.inject({ method: 'GET', url: '/' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^text\/html/);
    expect(res.body).toContain('<title>TaskFlow</title>');
  });
});
