import { buildApp, type AppOptions } from '../../src/app.js';
import { MemoryTaskRepository } from '../../src/repositories/memory/memory-task-repository.js';

/**
 * A fresh app on an empty in-memory store, with a fixed clock. Pass a notifier to observe completed tasks,
 * or a repo to replace the store.
 */
export function testApp(
  now = new Date('2027-03-15T09:00:00Z'),
  { notifier, repo }: Partial<Pick<AppOptions, 'notifier' | 'repo'>> = {},
) {
  const clock = () => now;
  return buildApp({ repo: repo ?? new MemoryTaskRepository(clock), now: clock, notifier });
}
