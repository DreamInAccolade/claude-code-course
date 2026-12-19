import { describe, expect, it } from 'vitest';
import { isOverdue } from '../../src/domain/overdue.js';
import { testApp } from '../support/test-app.js';

// The test clock in test/support/test-app.ts is 15 March 2027.
const TODAY = '2027-03-15';

describe('isOverdue', () => {
  it('is overdue when the due date is in the past', () => {
    expect(isOverdue({ dueDate: '2027-03-14', status: 'todo' }, TODAY)).toBe(true);
  });

  it('is not overdue when the task is done', () => {
    expect(isOverdue({ dueDate: '2027-03-01', status: 'done' }, TODAY)).toBe(false);
  });

  it('is not overdue without a due date', () => {
    expect(isOverdue({ dueDate: null, status: 'todo' }, TODAY)).toBe(false);
  });

  it('is not overdue when the task is due today', () => {
    expect(isOverdue({ dueDate: TODAY, status: 'in_progress' }, TODAY)).toBe(false);
  });
});

describe('GET /tasks?overdue=true', () => {
  it('returns only the overdue tasks', async () => {
    const app = testApp();
    const post = (payload: object) => app.inject({ method: 'POST', url: '/tasks', payload });
    await post({ title: 'late', dueDate: '2027-03-10' });
    await post({ title: 'due today', dueDate: TODAY });
    await post({ title: 'later', dueDate: '2027-04-01' });
    await post({ title: 'late but done', dueDate: '2027-03-01', status: 'done' });

    const res = await app.inject({ method: 'GET', url: '/tasks?overdue=true' });
    expect(res.json().items.map((t: { title: string }) => t.title)).toEqual(['late']);
    await app.close();
  });
});
