import { TaskModel, type TaskDocument } from '../models/Task.model.js';
import { ApiError } from '../utils/ApiError.js';
import type { CreateTaskInput, TaskQueryInput, UpdateTaskInput } from '../validators/task.validator.js';
import type { PaginationMeta, TaskDTO } from '../types/task.types.js';

/**
 * Maps a Mongoose document to the plain DTO shape returned by the API.
 * Keeps Mongo-specific fields (_id, __v, etc.) out of the HTTP contract.
 */
export function toTaskDTO(task: TaskDocument): TaskDTO {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    tags: task.tags ?? [],
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

interface ListResult {
  tasks: TaskDTO[];
  meta: PaginationMeta;
}

export async function listTasks(query: TaskQueryInput): Promise<ListResult> {
  const { status, priority, search, sortBy, order, page, limit } = query;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.$text = { $search: search };

  const sortDirection = order === 'asc' ? 1 : -1;
  const sort: Record<string, 1 | -1> = { [sortBy]: sortDirection };

  const skip = (page - 1) * limit;

  const [documents, total] = await Promise.all([
    TaskModel.find(filter).sort(sort).skip(skip).limit(limit),
    TaskModel.countDocuments(filter),
  ]);

  return {
    tasks: documents.map(toTaskDTO),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getTaskById(id: string): Promise<TaskDTO> {
  const task = await TaskModel.findById(id);
  if (!task) {
    throw ApiError.notFound(`Task with id "${id}" was not found`);
  }
  return toTaskDTO(task);
}

export async function createTask(input: CreateTaskInput): Promise<TaskDTO> {
  const task = await TaskModel.create({
    title: input.title,
    description: input.description,
    tags: input.tags,
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.priority !== undefined ? { priority: input.priority } : {}),
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
  });
  return toTaskDTO(task);
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<TaskDTO> {
  const task = await TaskModel.findByIdAndUpdate(
    id,
    { ...input },
    { new: true, runValidators: true },
  );
  if (!task) {
    throw ApiError.notFound(`Task with id "${id}" was not found`);
  }
  return toTaskDTO(task);
}

export async function deleteTask(id: string): Promise<void> {
  const task = await TaskModel.findByIdAndDelete(id);
  if (!task) {
    throw ApiError.notFound(`Task with id "${id}" was not found`);
  }
}

export interface TaskStats {
  total: number;
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  overdue: number;
}

export async function getTaskStats(): Promise<TaskStats> {
  const [statusAgg, priorityAgg, total, overdue] = await Promise.all([
    TaskModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    TaskModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    TaskModel.countDocuments(),
    TaskModel.countDocuments({
      dueDate: { $ne: null, $lt: new Date() },
      status: { $ne: 'done' },
    }),
  ]);

  const byStatus: Record<string, number> = {};
  for (const entry of statusAgg) byStatus[entry._id] = entry.count;

  const byPriority: Record<string, number> = {};
  for (const entry of priorityAgg) byPriority[entry._id] = entry.count;

  return { total, byStatus, byPriority, overdue };
}
