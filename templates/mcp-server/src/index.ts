#!/usr/bin/env node
// TaskFlow MCP server (stdio). Gives Claude Code read-only tools for an
// internal REST API. Swap the paths and fields for your own API.
//
// Env:
//   TASKFLOW_API_URL    base URL of the API (default http://localhost:3000)
//   TASKFLOW_API_TOKEN  optional bearer token, sent as Authorization header
//
// stdout is the MCP channel: log with console.error only.
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

const BASE_URL = (process.env.TASKFLOW_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const TOKEN = process.env.TASKFLOW_API_TOKEN;

type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };

// GET a path on the API and turn the answer into a tool result.
async function callApi(path: string): Promise<ToolResult> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { accept: 'application/json', ...(TOKEN ? { authorization: `Bearer ${TOKEN}` } : {}) },
      signal: AbortSignal.timeout(10_000),
    });
    const body = await res.text();
    if (!res.ok) {
      return { isError: true, content: [{ type: 'text', text: `TaskFlow API ${res.status} for GET ${path}: ${body.slice(0, 500)}` }] };
    }
    return { content: [{ type: 'text', text: body }] };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    return { isError: true, content: [{ type: 'text', text: `Cannot reach TaskFlow API at ${BASE_URL}: ${reason}` }] };
  }
}

function createServer(): McpServer {
  const server = new McpServer({ name: 'taskflow', version: '1.0.0' });

  server.registerTool(
    'get_task',
    {
      title: 'Get task',
      description: 'Fetch one TaskFlow task by id, with status, assignee and due date.',
      inputSchema: z.object({ id: z.string().min(1).describe('Task id (UUID)') }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => callApi(`/tasks/${encodeURIComponent(id)}`),
  );

  server.registerTool(
    'search_tasks',
    {
      title: 'Search tasks',
      description: 'List TaskFlow tasks, optionally filtered by status and a text query in the title.',
      inputSchema: z.object({
        status: z.enum(['todo', 'in_progress', 'done']).optional().describe('Filter by status'),
        query: z.string().optional().describe('Text to match in the task title'),
        limit: z.number().int().min(1).max(100).optional().describe('Max results, default 20'),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ status, query, limit }) => {
      const params = new URLSearchParams({ limit: String(limit ?? 20) });
      if (status) params.set('status', status);
      if (query) params.set('q', query);
      return callApi(`/tasks?${params}`);
    },
  );

  return server;
}

const handle = serveStdio(createServer);
console.error(`taskflow-mcp ready (API: ${BASE_URL})`);
process.on('SIGINT', () => void handle.close());
process.on('SIGTERM', () => void handle.close());
