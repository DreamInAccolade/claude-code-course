// PostToolUse hook: format the file Claude just edited.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const input = JSON.parse(readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path ?? '';

if (/\.(ts|js|json|md)$/.test(file)) {
  execFileSync(process.execPath, ['node_modules/prettier/bin/prettier.cjs', '--write', file], { cwd });
}
