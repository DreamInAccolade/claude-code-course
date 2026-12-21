/** Where to send webhooks, and the secret that signs them. */
export interface WebhookConfig {
  urls: string[];
  secret: string;
}

/** Runtime configuration, read once from the environment. */
export interface Config {
  port: number;
  databaseUrl: string | undefined;
  /** Undefined when WEBHOOK_URLS is not set: no webhook is sent. */
  webhooks: WebhookConfig | undefined;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) throw new Error(`Invalid PORT: ${env.PORT}`);
  return { port, databaseUrl: env.DATABASE_URL || undefined, webhooks: loadWebhooks(env) };
}

function loadWebhooks(env: NodeJS.ProcessEnv): WebhookConfig | undefined {
  const urls = (env.WEBHOOK_URLS ?? '')
    .split(',')
    .map((url) => url.trim())
    .filter((url) => url !== '');
  if (urls.length === 0) return undefined;

  urls.forEach((url, index) => {
    // The message gives the position, not the URL: webhook URLs often contain a token.
    if (!isHttpUrl(url)) throw new Error(`Invalid WEBHOOK_URLS: entry ${index + 1} is not an http(s) URL`);
    if (hasCredentials(url)) {
      throw new Error(
        `Invalid WEBHOOK_URLS: entry ${index + 1} contains a username or password, which is not supported`,
      );
    }
  });

  const secret = env.WEBHOOK_SECRET;
  if (!secret?.trim()) throw new Error('WEBHOOK_SECRET is required when WEBHOOK_URLS is set');
  return { urls, secret };
}

function isHttpUrl(value: string): boolean {
  const protocol = URL.parse(value)?.protocol;
  return protocol === 'http:' || protocol === 'https:';
}

/** fetch throws on such a URL, so no webhook would ever be delivered. */
function hasCredentials(value: string): boolean {
  const { username, password } = new URL(value);
  return username !== '' || password !== '';
}
