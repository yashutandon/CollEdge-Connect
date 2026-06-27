import { ClipboardList, SearchX } from 'lucide-react';
import { TaskRow } from './TaskRow';
import { EmptyState } from '../common/EmptyState';
import { Spinner } from '../common/Spinner';
import type { Task } from '../../types/task';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  hasActiveFilters: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggleDone: (task: Task) => void;
  onCreateClick: () => void;
}

export function TaskList({
  tasks,
  isLoading,
  hasActiveFilters,
  onEdit,
  onDelete,
  onToggleDone,
  onCreateClick,
}: TaskListProps) {
  if (isLoading && tasks.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <Spinner label="Loading tasks" size={24} />
      </div>
    );
  }

  if (tasks.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<SearchX size={20} />}
        title="No tasks match your filters"
        description="Try adjusting your search, status, or priority filters to find what you're looking for."
      />
    ) : (
      <EmptyState
        icon={<ClipboardList size={20} />}
        title="No tasks yet"
        description="Create your first task to start tracking what's todo, in progress, and done."
        action={
          <button
            onClick={onCreateClick}
            className="mt-1 text-sm font-medium text-info hover:underline cursor-pointer"
          >
            Create a task
          </button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onToggleDone={onToggleDone} />
      ))}
    </div>
  );
}
