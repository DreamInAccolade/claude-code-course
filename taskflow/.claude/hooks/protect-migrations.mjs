import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { basename, dirname } from 'node:path';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
const file = (input.tool_input?.file_path ?? '').replaceAll('\\', '/');
if (!/\/migrations\/[^/]+\.sql$/.test(file)) process.exit(0);

try {
  execFileSync('git', ['ls-files', '--error-unmatch', basename(file)], { cwd: dirname(file), stdio: 'ignore' });
} catch {
  process.exit(0); // not tracked: a new migration
}
process.stderr.write(
  `${basename(file)} is already in git, so it may have run. Do not edit it: create the next numbered migration instead.`,
);
process.exit(2);
