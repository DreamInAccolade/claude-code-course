import type { Task } from './types.js';

/** Today's date as YYYY-MM-DD (UTC), the same format as Task.dueDate. */
export const today = (now: Date = new Date()): string => now.toISOString().slice(0, 10);

/**
 * A task is overdue when its due date is in the past and it is not done.
 * A task due today is not overdue yet.
 */
export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>, todayDate: string): boolean {
  if (!task.dueDate || task.status === 'done') return false;
  return task.dueDate <= todayDate;
}
