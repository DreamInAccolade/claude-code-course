/** Runtime configuration, read once from the environment. */
export interface Config {
  port: number;
  databaseUrl: string | undefined;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0) throw new Error(`Invalid PORT: ${env.PORT}`);
  return { port, databaseUrl: env.DATABASE_URL || undefined };
}
