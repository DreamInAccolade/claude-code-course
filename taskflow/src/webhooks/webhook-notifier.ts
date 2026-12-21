import { createHmac } from 'node:crypto';
import type { FastifyBaseLogger } from 'fastify';
import type { WebhookConfig } from '../config/env.js';
import type { Task } from '../domain/task.js';

export type NotifierLog = Pick<FastifyBaseLogger, 'warn'>;

/** Tells other tools about tasks. The routes only talk to this interface. */
export interface TaskNotifier {
  /** Never rejects: failures are logged, so callers do not have to wait for it. */
  taskCompleted(task: Task, log: NotifierLog): Promise<void>;
}

export interface WebhookNotifierOptions extends WebhookConfig {
  now?: () => Date;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/** Sends a signed POST to each webhook URL. One attempt per URL, no retries. */
export class WebhookNotifier implements TaskNotifier {
  private readonly receivers: { url: string; origin: string }[];
  private readonly secret: string;
  private readonly now: () => Date;
  private readonly fetch: typeof fetch;
  private readonly timeoutMs: number;

  constructor(options: WebhookNotifierOptions) {
    // Parsed here, so that an invalid URL fails at startup and not during a delivery.
    this.receivers = options.urls.map((url) => ({ url, origin: new URL(url).origin }));
    this.secret = options.secret;
    this.now = options.now ?? (() => new Date());
    this.fetch = options.fetch ?? globalThis.fetch;
    this.timeoutMs = options.timeoutMs ?? 5000;
  }

  async taskCompleted(task: Task, log: NotifierLog): Promise<void> {
    // Serialised once: the signature must cover exactly the bytes that are sent.
    const body = JSON.stringify({ event: 'task.completed', task, sentAt: this.now().toISOString() });
    const signature = createHmac('sha256', this.secret).update(body).digest('hex');
    await Promise.all(
      this.receivers.map(({ url, origin }) => this.deliver(url, origin, body, signature, task.id, log)),
    );
  }

  private async deliver(
    url: string,
    receiver: string,
    body: string,
    signature: string,
    taskId: string,
    log: NotifierLog,
  ) {
    // Only the origin and the error's name and code are logged: webhook URLs often contain
    // a token, and fetch puts the URL in some of its error messages.
    try {
      const { fetch } = this;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'X-TaskFlow-Signature': signature },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      if (!response.ok) log.warn({ receiver, taskId, statusCode: response.status }, 'webhook refused by the receiver');
      // The answer's content is not used; cancelling frees the connection.
      await response.body?.cancel().catch(() => undefined);
    } catch (error) {
      log.warn({ receiver, taskId, ...describeError(error) }, 'webhook not delivered');
    }
  }
}

function describeError(error: unknown): { error: string; code?: string } {
  if (!(error instanceof Error)) return { error: 'unknown' };
  const code = (error.cause as { code?: unknown } | undefined)?.code;
  return typeof code === 'string' ? { error: error.name, code } : { error: error.name };
}
