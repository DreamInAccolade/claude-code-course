import type { Task } from './task.js';

/**
 * A task is newly done when an update moves it to `done` from another status.
 * Saving a done task again as done does not count.
 */
export function isNewlyDone(previous: Pick<Task, 'status'>, updated: Pick<Task, 'status'>): boolean {
  return previous.status !== 'done' && updated.status === 'done';
}
