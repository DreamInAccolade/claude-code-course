import { randomUUID } from 'node:crypto';
import type { NewTask, Task, TaskChanges, TaskFilter } from '../../domain/task.js';
import type { TaskRepository } from '../task-repository.js';

/** In-memory storage: used by the tests and when DATABASE_URL is not set. */
export class MemoryTaskRepository implements TaskRepository {
  private readonly tasks = new Map<string, Task>();

  constructor(private readonly now: () => Date = () => new Date()) {}

  async list(filter: TaskFilter = {}): Promise<Task[]> {
    const q = filter.q?.toLowerCase();
    return [...this.tasks.values()]
      .filter((task) => !filter.status || task.status === filter.status)
      .filter((task) => !filter.priority || task.priority === filter.priority)
      .filter((task) => !q || task.title.toLowerCase().includes(q))
      .sort((a, b) =>
        filter.sort === 'title' ? a.title.localeCompare(b.title) : a.createdAt.localeCompare(b.createdAt),
      );
  }

  async get(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async create(input: NewTask): Promise<Task> {
    const timestamp = this.now().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: input.title,
      description: input.description ?? '',
      status: input.status ?? 'todo',
      priority: input.priority ?? 'medium',
      dueDate: input.dueDate ?? null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.tasks.set(task.id, task);
    return task;
  }

  async update(id: string, changes: TaskChanges): Promise<Task | undefined> {
    const current = this.tasks.get(id);
    if (!current) return undefined;
    const updated: Task = {
      ...current,
      ...changes,
      id: current.id,
      createdAt: current.createdAt,
      updatedAt: this.now().toISOString(),
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }
}
