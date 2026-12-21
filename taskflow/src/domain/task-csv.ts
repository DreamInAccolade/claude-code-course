import type { Task } from './task.js';

const COLUMNS = ['id', 'title', 'status', 'priority', 'dueDate', 'createdAt'] as const;

function cell(value: string | null): string {
  let text = value ?? '';
  // A leading quote stops spreadsheets from reading the text as a formula.
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(tasks: Task[]): string {
  const rows = tasks.map((task) => COLUMNS.map((column) => cell(task[column])).join(','));
  return [COLUMNS.join(','), ...rows].join('\r\n') + '\r\n';
}
