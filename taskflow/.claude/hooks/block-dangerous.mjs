// PreToolUse hook: stop dangerous shell commands before they run.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const command = input.tool_input?.command ?? '';

const dangerous = [/rm\s+-rf/, /Remove-Item.*-Recurse/i, /git\s+reset\s+--hard/, /drop\s+table/i];

if (dangerous.some((pattern) => pattern.test(command))) {
  console.error('Blocked by the team hook: this command can destroy work. Ask a human.');
  process.exit(2);
}
