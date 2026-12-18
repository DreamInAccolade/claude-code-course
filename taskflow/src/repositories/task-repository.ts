import type { NewTask, Task, TaskChanges, TaskFilter } from '../domain/task.js';

/** Storage for tasks. The API only talks to this interface. */
export interface TaskRepository {
  list(filter?: TaskFilter): Promise<Task[]>;
  get(id: string): Promise<Task | undefined>;
  create(input: NewTask): Promise<Task>;
  update(id: string, changes: TaskChanges): Promise<Task | undefined>;
  remove(id: string): Promise<boolean>;
}
