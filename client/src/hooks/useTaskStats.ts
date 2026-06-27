import { useCallback, useEffect, useState } from 'react';
import * as tasksApi from '../api/tasks';
import type { TaskStats } from '../types/task';

interface UseTaskStatsResult {
  stats: TaskStats | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

export function useTaskStats(): UseTaskStatsResult {
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await tasksApi.fetchTaskStats();
      setStats(data);
    } catch {
      // Stats are a non-critical sidebar widget; fail silently and
      // keep the previous value rather than surfacing a second toast
      // on top of the main task-list error.
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { stats, isLoading, refresh };
}
