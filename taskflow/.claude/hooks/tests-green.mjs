// Stop hook: Claude cannot finish while the tests are red.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const input = JSON.parse(readFileSync(0, 'utf8'));
if (input.stop_hook_active) process.exit(0);

try {
  execFileSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run'], { cwd, stdio: 'pipe' });
} catch {
  console.error('The tests are red. Run npm test and fix them before you finish.');
  process.exit(2);
}
