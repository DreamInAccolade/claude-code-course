import pg from 'pg';

/** One connection pool for the whole process. */
export function createPool(connectionString: string): pg.Pool {
  return new pg.Pool({ connectionString });
}
