import { z } from 'zod';
import { TaskPriority, TaskStatus } from '../types/task.types.js';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const taskIdParamSchema = z.object({
  id: z.string().regex(objectIdPattern, 'Invalid task id'),
});

const titleSchema = z
  .string()
  .trim()
  .min(3, 'Title must be at least 3 characters')
  .max(120, 'Title cannot exceed 120 characters');

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, 'Description cannot exceed 2000 characters')
  .optional()
  .default('');

const dueDateSchema = z
  .string()
  .datetime({ message: 'dueDate must be a valid ISO date string' })
  .nullable()
  .optional();

const tagsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(10, 'A task can have at most 10 tags')
  .optional()
  .default([]);

export const createTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  status: z.enum(Object.values(TaskStatus) as [TaskStatus, ...TaskStatus[]]).optional(),
  priority: z.enum(Object.values(TaskPriority) as [TaskPriority, ...TaskPriority[]]).optional(),
  dueDate: dueDateSchema,
  tags: tagsSchema,
});

export const updateTaskSchema = z
  .object({
    title: titleSchema.optional(),
    description: descriptionSchema.optional(),
    status: z.enum(Object.values(TaskStatus) as [TaskStatus, ...TaskStatus[]]).optional(),
    priority: z.enum(Object.values(TaskPriority) as [TaskPriority, ...TaskPriority[]]).optional(),
    dueDate: dueDateSchema,
    tags: tagsSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update a task',
  });

export const taskQuerySchema = z.object({
  status: z.enum(Object.values(TaskStatus) as [TaskStatus, ...TaskStatus[]]).optional(),
  priority: z.enum(Object.values(TaskPriority) as [TaskPriority, ...TaskPriority[]]).optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'title']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
