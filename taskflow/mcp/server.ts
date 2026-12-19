import { readdir } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const server = new McpServer({ name: 'taskflow-tools', version: '1.0.0' });

server.registerTool(
  'next_migration_number',
  { description: 'Returns the next free number for a new SQL migration file in TaskFlow.' },
  async () => {
    const files = await readdir(new URL('../migrations', import.meta.url));
    const numbers = files.map((name) => Number.parseInt(name, 10)).filter(Number.isInteger);
    const next = String(Math.max(0, ...numbers) + 1).padStart(3, '0');
    return { content: [{ type: 'text', text: `Next migration file: ${next}_description.sql` }] };
  },
);

await server.connect(new StdioServerTransport());
