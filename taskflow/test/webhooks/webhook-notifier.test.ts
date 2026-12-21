import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Task } from '../../src/domain/task.js';
import { WebhookNotifier } from '../../src/webhooks/webhook-notifier.js';

const NOW = new Date('2027-03-15T09:00:00Z');
const SECRET = 's3cret-key';

const task: Task = {
  id: '5b0e2a56-9d1c-4a52-8f55-3c1f6b1d7a10',
  title: 'Café ✓',
  description: '',
  status: 'done',
  priority: 'high',
  dueDate: null,
  createdAt: '2027-03-14T08:00:00.000Z',
  updatedAt: '2027-03-15T09:00:00.000Z',
};

// Written out by hand, and its signature computed with a one-off node command, not with the class.
const EXPECTED_BODY =
  '{"event":"task.completed","task":{"id":"5b0e2a56-9d1c-4a52-8f55-3c1f6b1d7a10","title":"Café ✓","description":"","status":"done","priority":"high","dueDate":null,"createdAt":"2027-03-14T08:00:00.000Z","updatedAt":"2027-03-15T09:00:00.000Z"},"sentAt":"2027-03-15T09:00:00.000Z"}';
const EXPECTED_SIGNATURE = 'f7826454ded096cbd07799b3a49a4340c5f38b41c7b1dc49caa9b56c11662ca3';

type FetchFn = typeof fetch;

function okResponse(status = 200) {
  return new Response(null, { status });
}

function setup(fetchImpl: FetchFn, options: { urls?: string[]; timeoutMs?: number } = {}) {
  const fetchMock = vi.fn(fetchImpl);
  const log = { warn: vi.fn() };
  const notifier = new WebhookNotifier({
    urls: options.urls ?? ['https://a.example.com/hook'],
    secret: SECRET,
    now: () => NOW,
    fetch: fetchMock as unknown as FetchFn,
    ...(options.timeoutMs === undefined ? {} : { timeoutMs: options.timeoutMs }),
  });
  return { notifier, fetchMock, log };
}

function initOf(fetchMock: ReturnType<typeof vi.fn>, call = 0): RequestInit {
  return fetchMock.mock.calls[call]?.[1] as RequestInit;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('WebhookNotifier', () => {
  it('sends one POST per URL with the expected headers and body', async () => {
    const urls = ['https://a.example.com/hook', 'https://b.example.com/other'];
    const { notifier, fetchMock, log } = setup(async () => okResponse(), { urls });

    await notifier.taskCompleted(task, log);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual(urls);
    for (const [, init] of fetchMock.mock.calls) {
      const i = init as RequestInit;
      expect(i.method).toBe('POST');
      expect((i.headers as Record<string, string>)['content-type']).toBe('application/json');
      expect(i.redirect).toBe('error');
      expect(JSON.parse(i.body as string)).toStrictEqual({
        event: 'task.completed',
        task,
        sentAt: '2027-03-15T09:00:00.000Z',
      });
    }
  });

  it('signs the exact body with HMAC-SHA256 in hex (non-ASCII title)', async () => {
    const { notifier, fetchMock, log } = setup(async () => okResponse());

    await notifier.taskCompleted(task, log);

    const init = initOf(fetchMock);
    expect(init.body).toBe(EXPECTED_BODY);
    expect((init.headers as Record<string, string>)['X-TaskFlow-Signature']).toBe(EXPECTED_SIGNATURE);
  });

  it('sends the same body and signature to every URL, and one failure does not stop the others', async () => {
    const urls = ['https://a.example.com/1', 'https://b.example.com/2', 'https://c.example.com/3'];
    const { notifier, fetchMock, log } = setup(
      async (input) => {
        if (String(input).includes('b.example.com')) throw new TypeError('fetch failed');
        return okResponse();
      },
      { urls },
    );

    await expect(notifier.taskCompleted(task, log)).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    const inits = [0, 1, 2].map((n) => initOf(fetchMock, n));
    for (const init of inits) {
      expect(init.body).toBe(EXPECTED_BODY);
      expect((init.headers as Record<string, string>)['X-TaskFlow-Signature']).toBe(EXPECTED_SIGNATURE);
    }
    expect(log.warn).toHaveBeenCalledTimes(1);
  });

  it('logs nothing on a 2xx answer', async () => {
    const { notifier, log } = setup(async () => okResponse(204));

    await notifier.taskCompleted(task, log);

    expect(log.warn).not.toHaveBeenCalled();
  });

  it('resolves and logs one warning when fetch rejects', async () => {
    const { notifier, log } = setup(async () => {
      throw new TypeError('fetch failed');
    });

    await expect(notifier.taskCompleted(task, log)).resolves.toBeUndefined();

    expect(log.warn).toHaveBeenCalledTimes(1);
  });

  it('resolves and logs one warning on a 500 answer', async () => {
    const { notifier, log } = setup(async () => okResponse(500));

    await expect(notifier.taskCompleted(task, log)).resolves.toBeUndefined();

    expect(log.warn).toHaveBeenCalledTimes(1);
  });

  it('resolves and logs one warning on a timeout', async () => {
    const { notifier, log } = setup(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init?.signal as AbortSignal;
          signal.addEventListener('abort', () => reject(signal.reason));
        }),
      { timeoutMs: 10 },
    );

    await expect(notifier.taskCompleted(task, log)).resolves.toBeUndefined();

    expect(log.warn).toHaveBeenCalledTimes(1);
  });

  it('uses a 5000 ms timeout by default', async () => {
    const spy = vi.spyOn(AbortSignal, 'timeout');
    const { notifier, log } = setup(async () => okResponse());

    await notifier.taskCompleted(task, log);

    expect(spy).toHaveBeenCalledWith(5000);
  });

  it('never logs the path of the URL, only its origin', async () => {
    const url = 'https://hooks.example.com/services/SECRET-TOKEN-123';
    const { notifier, log } = setup(
      async () => {
        throw new TypeError(`fetch failed for ${url}`, { cause: { code: 'ECONNREFUSED' } });
      },
      { urls: [url] },
    );

    await notifier.taskCompleted(task, log);

    expect(log.warn).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(log.warn.mock.calls);
    expect(logged).toContain('https://hooks.example.com');
    expect(logged).not.toContain('SECRET-TOKEN-123');
    expect(logged).not.toContain('/services');
  });

  it('does not log the path on a refused answer either', async () => {
    const url = 'https://hooks.example.com/services/SECRET-TOKEN-123';
    const { notifier, log } = setup(async () => okResponse(500), { urls: [url] });

    await notifier.taskCompleted(task, log);

    const logged = JSON.stringify(log.warn.mock.calls);
    expect(logged).toContain('https://hooks.example.com');
    expect(logged).not.toContain('SECRET-TOKEN-123');
  });

  it('handles a rejection that is not an Error', async () => {
    const { notifier, log } = setup(async () => {
      throw 'boom';
    });

    await expect(notifier.taskCompleted(task, log)).resolves.toBeUndefined();

    expect(log.warn).toHaveBeenCalledTimes(1);
  });
});
