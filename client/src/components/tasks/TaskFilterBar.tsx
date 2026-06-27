import { Search, ArrowUpDown, X } from 'lucide-react';
import { TaskPriority, TaskStatus } from '../../types/task';
import type { TaskFilters, TaskSortField } from '../../types/task';

interface TaskFilterBarProps {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  filters: TaskFilters;
  onFiltersChange: (next: Partial<TaskFilters>) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

const SORT_OPTIONS: { value: TaskSortField; label: string }[] = [
  { value: 'createdAt', label: 'Date created' },
  { value: 'updatedAt', label: 'Last updated' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export function TaskFilterBar({
  searchInput,
  onSearchInputChange,
  filters,
  onFiltersChange,
  onClear,
  hasActiveFilters,
}: TaskFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          type="text"
          value={searchInput}
          onChange={(event) => onSearchInputChange(event.target.value)}
          placeholder="Search tasks..."
          aria-label="Search tasks"
          className="w-full rounded-[var(--radius-control)] border border-border-strong bg-canvas-raised py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-info transition-colors"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filters.status ?? ''}
          onChange={(event) =>
            onFiltersChange({ status: (event.target.value || undefined) as TaskFilters['status'] })
          }
          aria-label="Filter by status"
          className="rounded-[var(--radius-control)] border border-border-strong bg-canvas-raised px-3 py-2 text-sm text-ink cursor-pointer focus:outline-none focus:border-info"
        >
          <option value="">All statuses</option>
          <option value={TaskStatus.TODO}>To do</option>
          <option value={TaskStatus.IN_PROGRESS}>In progress</option>
          <option value={TaskStatus.DONE}>Done</option>
        </select>

        <select
          value={filters.priority ?? ''}
          onChange={(event) =>
            onFiltersChange({ priority: (event.target.value || undefined) as TaskFilters['priority'] })
          }
          aria-label="Filter by priority"
          className="rounded-[var(--radius-control)] border border-border-strong bg-canvas-raised px-3 py-2 text-sm text-ink cursor-pointer focus:outline-none focus:border-info"
        >
          <option value="">All priorities</option>
          <option value={TaskPriority.HIGH}>High priority</option>
          <option value={TaskPriority.MEDIUM}>Medium priority</option>
          <option value={TaskPriority.LOW}>Low priority</option>
        </select>

        <div className="flex items-center gap-1 rounded-[var(--radius-control)] border border-border-strong bg-canvas-raised px-2">
          <ArrowUpDown size={13} className="text-ink-faint" />
          <select
            value={filters.sortBy}
            onChange={(event) => onFiltersChange({ sortBy: event.target.value as TaskSortField })}
            aria-label="Sort by"
            className="bg-transparent py-2 pr-1 text-sm text-ink cursor-pointer focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-2 text-sm text-ink-muted hover:text-signal hover:bg-signal-soft transition-colors cursor-pointer"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
