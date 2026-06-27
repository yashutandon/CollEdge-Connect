import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import * as tasksApi from '../api/tasks';
import type {
  CreateTaskPayload,
  PaginationMeta,
  Task,
  TaskFilters,
  UpdateTaskPayload,
} from '../types/task';
import { AppError } from '../api/httpClient';

const DEFAULT_FILTERS: TaskFilters = {
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 50,
};

interface UseTasksResult {
  tasks: Task[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  filters: TaskFilters;
  setFilters: (next: Partial<TaskFilters>) => void;
  refresh: () => Promise<void>;
  addTask: (payload: CreateTaskPayload) => Promise<Task | null>;
  editTask: (id: string, payload: UpdateTaskPayload) => Promise<Task | null>;
  removeTask: (id: string) => Promise<boolean>;
}

/**
 * Central hook for the task list: owns filter state, fetches from the
 * API, and exposes optimistic-feeling CRUD actions that refresh state
 * locally so the UI updates instantly without a full page reload.
 */
export function useTasks(): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<TaskFilters>(DEFAULT_FILTERS);

  const setFilters = useCallback((next: Partial<TaskFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...next, page: next.page ?? 1 }));
  }, []);

  const fetchAndSet = useCallback(async (currentFilters: TaskFilters, signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await tasksApi.fetchTasks(currentFilters);
      if (signal?.aborted) return;
      setTasks(result.tasks);
      setMeta(result.meta);
    } catch (err) {
      if (signal?.aborted) return;
      const message = err instanceof AppError ? err.message : 'Failed to load tasks';
      setError(message);
      toast.error(message);
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetchAndSet(filters, controller.signal);
    return () => controller.abort();
  }, [filters, fetchAndSet]);

  const refresh = useCallback(async () => {
    await fetchAndSet(filters);
  }, [filters, fetchAndSet]);

  const addTask = useCallback(
    async (payload: CreateTaskPayload): Promise<Task | null> => {
      setIsMutating(true);
      try {
        const created = await tasksApi.createTask(payload);
        // Prepend locally for an instant update, then reconcile with the server.
        setTasks((prev) => [created, ...prev]);
        setMeta((prev) => (prev ? { ...prev, total: prev.total + 1 } : prev));
        toast.success(`"${created.title}" was created`);
        return created;
      } catch (err) {
        if (err instanceof AppError) {
          if (!err.fieldErrors) toast.error(err.message);
          throw err;
        }
        toast.error('Failed to create task');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const editTask = useCallback(
    async (id: string, payload: UpdateTaskPayload): Promise<Task | null> => {
      setIsMutating(true);
      try {
        const updated = await tasksApi.updateTask(id, payload);
        setTasks((prev) => prev.map((task) => (task.id === id ? updated : task)));
        toast.success(`"${updated.title}" was updated`);
        return updated;
      } catch (err) {
        if (err instanceof AppError) {
          if (!err.fieldErrors) toast.error(err.message);
          throw err;
        }
        toast.error('Failed to update task');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [],
  );

  const removeTask = useCallback(async (id: string): Promise<boolean> => {
    setIsMutating(true);
    const snapshot = tasks;
    setTasks((prev) => prev.filter((task) => task.id !== id));
    try {
      await tasksApi.deleteTask(id);
      setMeta((prev) => (prev ? { ...prev, total: Math.max(0, prev.total - 1) } : prev));
      toast.success('Task deleted');
      return true;
    } catch (err) {
      setTasks(snapshot); // roll back optimistic removal
      const message = err instanceof AppError ? err.message : 'Failed to delete task';
      toast.error(message);
      return false;
    } finally {
      setIsMutating(false);
    }
  }, [tasks]);

  return {
    tasks,
    meta,
    isLoading,
    isMutating,
    error,
    filters,
    setFilters,
    refresh,
    addTask,
    editTask,
    removeTask,
  };
}
