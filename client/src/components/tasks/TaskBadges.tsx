import clsx from 'clsx';
import { STATUS_META, PRIORITY_META } from './taskMeta';
import type { TaskStatus as TaskStatusType, TaskPriority as TaskPriorityType } from '../../types/task';

export function StatusBadge({ status }: { status: TaskStatusType }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        meta.soft,
      )}
      style={{ color: meta.color }}
    >
      <Icon size={12} strokeWidth={2.5} />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriorityType }) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={clsx('inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium', meta.soft)}
      style={{ color: meta.color }}
    >
      {meta.label}
    </span>
  );
}
