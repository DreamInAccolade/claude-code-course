import pg from 'pg';
import { buildApp } from './app.js';
import { MemoryTaskRepository } from './repositories/memory-repository.js';
import { PostgresTaskRepository } from './repositories/postgres-repository.js';

const databaseUrl = process.env.DATABASE_URL;
const repo = databaseUrl
  ? new PostgresTaskRepository(new pg.Pool({ connectionString: databaseUrl }))
  : new MemoryTaskRepository();

const app = buildApp({ repo, logger: true });
const port = Number(process.env.PORT ?? 3000);

app.listen({ port, host: '0.0.0.0' }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
