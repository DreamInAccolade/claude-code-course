import type { NewTask, Task, TaskChanges, TaskFilter, TaskStatus } from '../domain/task.js';

export interface TaskUpdate {
  task: Task;
  /** The status this update replaced, read atomically with it, so concurrent updates cannot both complete a task. */
  previousStatus: TaskStatus;
}

/** Storage for tasks. The API only talks to this interface. */
export interface TaskRepository {
  list(filter?: TaskFilter): Promise<Task[]>;
  get(id: string): Promise<Task | undefined>;
  create(input: NewTask): Promise<Task>;
  update(id: string, changes: TaskChanges): Promise<TaskUpdate | undefined>;
  remove(id: string): Promise<boolean>;
}
