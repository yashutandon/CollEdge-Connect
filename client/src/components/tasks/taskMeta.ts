import { Circle, CircleDot, CircleCheck } from 'lucide-react';
import { TaskPriority, TaskStatus } from '../../types/task';
import type { TaskStatus as TaskStatusType, TaskPriority as TaskPriorityType } from '../../types/task';

export const STATUS_META: Record<
  TaskStatusType,
  { label: string; color: string; soft: string; icon: typeof Circle }
> = {
  [TaskStatus.TODO]: { label: 'To do', color: 'var(--color-ink-muted)', soft: 'bg-border/50', icon: Circle },
  [TaskStatus.IN_PROGRESS]: {
    label: 'In progress',
    color: 'var(--color-progress)',
    soft: 'bg-progress-soft',
    icon: CircleDot,
  },
  [TaskStatus.DONE]: {
    label: 'Done',
    color: 'var(--color-success)',
    soft: 'bg-success-soft',
    icon: CircleCheck,
  },
};

export const PRIORITY_META: Record<TaskPriorityType, { label: string; color: string; soft: string }> = {
  [TaskPriority.LOW]: { label: 'Low', color: 'var(--color-ink-muted)', soft: 'bg-border/50' },
  [TaskPriority.MEDIUM]: { label: 'Medium', color: 'var(--color-info)', soft: 'bg-info-soft' },
  [TaskPriority.HIGH]: { label: 'High', color: 'var(--color-signal)', soft: 'bg-signal-soft' },
};
