import { describe, expect, it } from 'vitest';
import { TASK_PRIORITIES, TASK_STATUSES } from '../../src/domain/task.js';

describe('TASK_STATUSES', () => {
  it('lists the statuses in workflow order', () => {
    expect([...TASK_STATUSES]).toEqual(['todo', 'in_progress', 'done']);
  });

  it('has no duplicates', () => {
    expect(new Set(TASK_STATUSES).size).toBe(TASK_STATUSES.length);
  });
});

describe('TASK_PRIORITIES', () => {
  it('lists the priorities from lowest to highest', () => {
    expect([...TASK_PRIORITIES]).toEqual(['low', 'medium', 'high']);
  });

  it('has no duplicates', () => {
    expect(new Set(TASK_PRIORITIES).size).toBe(TASK_PRIORITIES.length);
  });
});
