import { describe, expect, it } from 'vitest';
import { isNewlyDone } from '../../src/domain/completion.js';
import type { TaskStatus } from '../../src/domain/task.js';

describe('isNewlyDone', () => {
  it.each<[TaskStatus, TaskStatus]>([
    ['todo', 'done'],
    ['in_progress', 'done'],
  ])('is true when a task goes from %s to %s', (previous, updated) => {
    expect(isNewlyDone({ status: previous }, { status: updated })).toBe(true);
  });

  it.each<[TaskStatus, TaskStatus]>([
    ['done', 'done'],
    ['done', 'todo'],
    ['done', 'in_progress'],
    ['todo', 'in_progress'],
    ['todo', 'todo'],
  ])('is false when a task goes from %s to %s', (previous, updated) => {
    expect(isNewlyDone({ status: previous }, { status: updated })).toBe(false);
  });
});
