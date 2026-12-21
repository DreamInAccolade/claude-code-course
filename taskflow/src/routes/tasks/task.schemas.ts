import { TASK_PRIORITIES, TASK_STATUSES } from '../../domain/task.js';

/** JSON schemas Fastify uses to validate requests. */
export const taskProperties = {
  title: { type: 'string', minLength: 1, maxLength: 200 },
  description: { type: 'string', maxLength: 5000 },
  status: { type: 'string', enum: [...TASK_STATUSES] },
  priority: { type: 'string', enum: [...TASK_PRIORITIES] },
  dueDate: { type: ['string', 'null'], format: 'date' },
} as const;

export const idParams = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string', format: 'uuid' } },
} as const;

const filterProperties = {
  status: taskProperties.status,
  priority: taskProperties.priority,
  overdue: { type: 'boolean' },
  q: { type: 'string', minLength: 1, maxLength: 200 },
} as const;

export const exportQuery = { type: 'object', additionalProperties: false, properties: filterProperties } as const;

export const listQuery = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ...filterProperties,
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    offset: { type: 'integer', minimum: 0, default: 0 },
  },
} as const;

export const createBody = {
  type: 'object',
  required: ['title'],
  additionalProperties: false,
  properties: taskProperties,
} as const;

export const updateBody = {
  type: 'object',
  minProperties: 1,
  additionalProperties: false,
  properties: taskProperties,
} as const;
