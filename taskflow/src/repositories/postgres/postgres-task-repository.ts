import type pg from 'pg';
import type { NewTask, Task, TaskChanges, TaskFilter } from '../../domain/task.js';
import type { TaskRepository, TaskUpdate } from '../task-repository.js';
import { TASK_COLUMNS, toTask, type TaskRow } from './task-row.js';

/** Postgres storage, used when DATABASE_URL is set (see docker-compose.yml). */
export class PostgresTaskRepository implements TaskRepository {
  constructor(private readonly pool: pg.Pool) {}

  async list(filter: TaskFilter = {}): Promise<Task[]> {
    const where: string[] = [];
    const values: unknown[] = [];
    if (filter.status) {
      values.push(filter.status);
      where.push(`status = $${values.length}`);
    }
    if (filter.priority) {
      values.push(filter.priority);
      where.push(`priority = $${values.length}`);
    }
    if (filter.q) {
      // strpos, not ILIKE: % and _ in the search text stay ordinary characters.
      values.push(filter.q);
      where.push(`strpos(lower(title), lower($${values.length})) > 0`);
    }
    const sql = `SELECT * FROM tasks ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at, id`;
    const { rows } = await this.pool.query<TaskRow>(sql, values);
    return rows.map(toTask);
  }

  async get(id: string): Promise<Task | undefined> {
    const { rows } = await this.pool.query<TaskRow>('SELECT * FROM tasks WHERE id = $1', [id]);
    return rows[0] ? toTask(rows[0]) : undefined;
  }

  async create(input: NewTask): Promise<Task> {
    const { rows } = await this.pool.query<TaskRow>(
      `INSERT INTO tasks (title, description, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [input.title, input.description ?? '', input.status ?? 'todo', input.priority ?? 'medium', input.dueDate ?? null],
    );
    return toTask(rows[0] as TaskRow);
  }

  async update(id: string, changes: TaskChanges): Promise<TaskUpdate | undefined> {
    const sets: string[] = [];
    const values: unknown[] = [];
    for (const [field, column] of Object.entries(TASK_COLUMNS) as [keyof TaskChanges, string][]) {
      if (changes[field] !== undefined) {
        values.push(changes[field]);
        sets.push(`${column} = $${values.length}`);
      }
    }
    if (sets.length === 0) {
      const task = await this.get(id);
      return task && { task, previousStatus: task.status };
    }
    values.push(id);
    // FOR UPDATE: a concurrent update of the same task waits here, then reads the status we wrote.
    const { rows } = await this.pool.query<TaskRow & { previous_status: Task['status'] }>(
      `WITH previous AS (SELECT id, status FROM tasks WHERE id = $${values.length} FOR UPDATE)
       UPDATE tasks SET ${sets.join(', ')}, updated_at = now()
       FROM previous WHERE tasks.id = previous.id
       RETURNING tasks.*, previous.status AS previous_status`,
      values,
    );
    return rows[0] && { task: toTask(rows[0]), previousStatus: rows[0].previous_status };
  }

  async remove(id: string): Promise<boolean> {
    const { rowCount } = await this.pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return (rowCount ?? 0) > 0;
  }
}
