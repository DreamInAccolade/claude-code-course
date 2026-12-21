import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import pg from 'pg';
import { z } from 'zod';

const pool = new pg.Pool({
  connectionString: process.env.READER_DATABASE_URL ?? 'postgres://reader:reader@localhost:5432/taskflow',
});
const server = new McpServer({ name: 'taskflow-db', version: '1.0.0' });

server.registerTool(
  'query_db',
  {
    description: 'Runs one read-only SQL query on the TaskFlow Postgres database and returns up to 50 rows.',
    inputSchema: { sql: z.string().describe('One SELECT query') },
  },
  async ({ sql }) => {
    try {
      const { rows } = await pool.query(sql);
      return { content: [{ type: 'text', text: JSON.stringify(rows.slice(0, 50), null, 2) }] };
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: String(error) }] };
    }
  },
);

await server.connect(new StdioServerTransport());
