import type { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/sendSuccess.js';
import * as taskService from '../services/task.service.js';
import { getValidated, type TypedRequest } from '../types/express.types.js';
import type {
  CreateTaskInput,
  TaskQueryInput,
  UpdateTaskInput,
} from '../validators/task.validator.js';

export const getTasks = asyncHandler<TypedRequest<unknown, TaskQueryInput>>(
  async (req, res: Response) => {
    const { query } = getValidated(req);
    const { tasks, meta } = await taskService.listTasks(query);
    sendSuccess(res, tasks, 200, meta);
  },
);

export const getTask = asyncHandler<TypedRequest<unknown, Record<string, never>, { id: string }>>(
  async (req, res: Response) => {
    const { params } = getValidated(req);
    const task = await taskService.getTaskById(params.id);
    sendSuccess(res, task);
  },
);

export const createTask = asyncHandler<TypedRequest<CreateTaskInput>>(
  async (req, res: Response) => {
    const { body } = getValidated(req);
    const task = await taskService.createTask(body);
    sendSuccess(res, task, 201);
  },
);

export const updateTask = asyncHandler<
  TypedRequest<UpdateTaskInput, Record<string, never>, { id: string }>
>(async (req, res: Response) => {
  const { params, body } = getValidated(req);
  const task = await taskService.updateTask(params.id, body);
  sendSuccess(res, task);
});

export const deleteTask = asyncHandler<
  TypedRequest<unknown, Record<string, never>, { id: string }>
>(async (req, res: Response) => {
  const { params } = getValidated(req);
  await taskService.deleteTask(params.id);
  sendSuccess(res, { id: params.id });
});

export const getTaskStats = asyncHandler(async (_req, res: Response) => {
  const stats = await taskService.getTaskStats();
  sendSuccess(res, stats);
});
