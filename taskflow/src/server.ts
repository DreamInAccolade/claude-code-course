import { buildApp } from './app.js';
import { loadConfig } from './config/env.js';
import { MemoryTaskRepository } from './repositories/memory/memory-task-repository.js';
import { createPool } from './repositories/postgres/pool.js';
import { PostgresTaskRepository } from './repositories/postgres/postgres-task-repository.js';

const config = loadConfig();
const repo = config.databaseUrl
  ? new PostgresTaskRepository(createPool(config.databaseUrl))
  : new MemoryTaskRepository();

const app = buildApp({ repo, logger: true });

app.listen({ port: config.port, host: '0.0.0.0' }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
