import { httpClient, toAppError } from './httpClient';
import type {
  ApiSuccessResponse,
  CreateTaskPayload,
  PaginationMeta,
  Task,
  TaskFilters,
  TaskStats,
  UpdateTaskPayload,
} from '../types/task';

export interface ListTasksResult {
  tasks: Task[];
  meta: PaginationMeta;
}

function buildQueryParams(filters: TaskFilters): Record<string, string | number> {
  const params: Record<string, string | number> = {
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
  };
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.search) params.search = filters.search;
  return params;
}

export async function fetchTasks(filters: TaskFilters): Promise<ListTasksResult> {
  try {
    const { data } = await httpClient.get<ApiSuccessResponse<Task[]>>('/tasks', {
      params: buildQueryParams(filters),
    });
    return {
      tasks: data.data,
      meta:
        data.meta ?? {
          total: data.data.length,
          page: 1,
          limit: data.data.length,
          totalPages: 1,
        },
    };
  } catch (error) {
    throw toAppError(error);
  }
}

export async function fetchTaskStats(): Promise<TaskStats> {
  try {
    const { data } = await httpClient.get<ApiSuccessResponse<TaskStats>>('/tasks/stats');
    return data.data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  try {
    const { data } = await httpClient.post<ApiSuccessResponse<Task>>('/tasks', payload);
    return data.data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
  try {
    const { data } = await httpClient.patch<ApiSuccessResponse<Task>>(`/tasks/${id}`, payload);
    return data.data;
  } catch (error) {
    throw toAppError(error);
  }
}

export async function deleteTask(id: string): Promise<void> {
  try {
    await httpClient.delete(`/tasks/${id}`);
  } catch (error) {
    throw toAppError(error);
  }
}
