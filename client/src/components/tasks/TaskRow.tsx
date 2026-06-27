import { useState } from 'react';
import clsx from 'clsx';
import { Calendar, Pencil, Trash2, Tag } from 'lucide-react';
import { STATUS_META } from './taskMeta';
import { PriorityBadge } from './TaskBadges';
import type { Task } from '../../types/task';

interface TaskRowProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleDone: (task: Task) => void;
}

function formatDueDate(dueDate: string | null): { label: string; isOverdue: boolean } | null {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  const now = new Date();
  const isOverdue = date.getTime() < now.setHours(0, 0, 0, 0);
  const label = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return { label, isOverdue };
}

export function TaskRow({ task, onEdit, onDelete, onToggleDone }: TaskRowProps) {
  const [isHovered, setIsHovered] = useState(false);
  const statusMeta = STATUS_META[task.status];
  const due = formatDueDate(task.dueDate);
  const isDone = task.status === 'done';

  return (
    <div
      className="group relative flex items-stretch gap-0 rounded-[var(--radius-card)] border border-border bg-canvas-raised transition-shadow hover:shadow-sm"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Signature status spine */}
      <button
        onClick={() => onToggleDone(task)}
        title={isDone ? 'Mark as to do' : 'Mark as done'}
        aria-label={isDone ? 'Mark as to do' : 'Mark as done'}
        className="w-1.5 shrink-0 rounded-l-[var(--radius-card)] cursor-pointer transition-opacity hover:opacity-80"
        style={{ backgroundColor: statusMeta.color }}
      />

      <div className="flex flex-1 flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p
              className={clsx(
                'font-medium text-ink truncate',
                isDone && 'line-through text-ink-faint',
              )}
            >
              {task.title}
            </p>
          </div>
          {task.description && (
            <p className="mt-0.5 text-sm text-ink-muted line-clamp-1">{task.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {due && (
              <span
                className={clsx(
                  'inline-flex items-center gap-1 font-mono text-xs',
                  due.isOverdue && !isDone ? 'text-signal font-medium' : 'text-ink-faint',
                )}
              >
                <Calendar size={12} />
                {due.label}
              </span>
            )}
            {task.tags.length > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-ink-faint">
                <Tag size={12} />
                {task.tags.join(', ')}
              </span>
            )}
          </div>
        </div>

        <div
          className={clsx(
            'flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100',
            isHovered && 'opacity-100',
          )}
        >
          <button
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded-md p-2 text-ink-muted hover:bg-border/60 hover:text-ink transition-colors cursor-pointer"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="rounded-md p-2 text-ink-muted hover:bg-signal-soft hover:text-signal transition-colors cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
