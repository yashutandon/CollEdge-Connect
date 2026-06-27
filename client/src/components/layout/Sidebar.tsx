import { ListTodo, CircleDot, CircleCheck, AlertCircle } from 'lucide-react';
import type { TaskStats } from '../../types/task';
import clsx from 'clsx';

interface SidebarProps {
  stats: TaskStats | null;
  activeStatus: string | undefined;
  onStatusSelect: (status: string | undefined) => void;
}

export function Sidebar({ stats, activeStatus, onStatusSelect }: SidebarProps) {
  const rows = [
    {
      key: undefined,
      label: 'All tasks',
      count: stats?.total ?? 0,
      icon: ListTodo,
      color: 'var(--color-ink)',
    },
    {
      key: 'todo',
      label: 'To do',
      count: stats?.byStatus.todo ?? 0,
      icon: ListTodo,
      color: 'var(--color-ink-muted)',
    },
    {
      key: 'in_progress',
      label: 'In progress',
      count: stats?.byStatus.in_progress ?? 0,
      icon: CircleDot,
      color: 'var(--color-progress)',
    },
    {
      key: 'done',
      label: 'Done',
      count: stats?.byStatus.done ?? 0,
      icon: CircleCheck,
      color: 'var(--color-success)',
    },
  ] as const;

  return (
    <aside className="flex flex-col gap-1 border-r border-border px-3 py-6 sm:w-56 sm:shrink-0">
      <p className="px-3 pb-2 font-mono text-[11px] uppercase tracking-wide text-ink-faint">
        Workspace
      </p>
      {rows.map((row) => {
        const Icon = row.icon;
        const isActive = activeStatus === row.key;
        return (
          <button
            key={row.label}
            onClick={() => onStatusSelect(row.key)}
            className={clsx(
              'flex items-center justify-between rounded-[var(--radius-control)] px-3 py-2 text-sm transition-colors cursor-pointer',
              isActive ? 'bg-ink text-canvas' : 'text-ink-muted hover:bg-border/50 hover:text-ink',
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon size={15} style={!isActive ? { color: row.color } : undefined} />
              {row.label}
            </span>
            <span className="font-mono text-xs">{row.count}</span>
          </button>
        );
      })}

      {stats && stats.overdue > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-[var(--radius-control)] bg-signal-soft px-3 py-2.5 text-signal">
          <AlertCircle size={15} />
          <span className="text-xs font-medium">
            {stats.overdue} task{stats.overdue === 1 ? '' : 's'} overdue
          </span>
        </div>
      )}
    </aside>
  );
}
