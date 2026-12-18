import type { Task, TaskChanges } from '../../domain/task.js';

/** A row of the `tasks` table, as returned by `pg`. */
export interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: Task['status'];
  priority: Task['priority'];
  due_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

/** Column name for each updatable Task field. */
export const TASK_COLUMNS: Record<keyof TaskChanges, string> = {
  title: 'title',
  description: 'description',
  status: 'status',
  priority: 'priority',
  dueDate: 'due_date',
};

/** Converts a database row to the API's Task shape. */
export function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date ? row.due_date.toISOString().slice(0, 10) : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
