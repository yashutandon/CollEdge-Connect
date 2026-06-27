import { useMemo, useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useTaskStats } from '../hooks/useTaskStats';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Header } from '../components/layout/Header';
import { Sidebar } from '../components/layout/Sidebar';
import { TaskFilterBar } from '../components/tasks/TaskFilterBar';
import { TaskList } from '../components/tasks/TaskList';
import { TaskModal } from '../components/tasks/TaskModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Pagination } from '../components/tasks/Pagination';
import type { CreateTaskPayload, Task, UpdateTaskPayload } from '../types/task';

export function TaskTrackerPage() {
  const { tasks, meta, isLoading, isMutating, filters, setFilters, addTask, editTask, removeTask } =
    useTasks();
  const { stats, refresh: refreshStats } = useTaskStats();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync the debounced search text into the actual filter state that drives fetching.
  useMemo(() => {
    setFilters({ search: debouncedSearch || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.search);

  function openCreateModal() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  async function handleFormSubmit(payload: CreateTaskPayload | UpdateTaskPayload): Promise<Task | null> {
    const result = editingTask
      ? await editTask(editingTask.id, payload as UpdateTaskPayload)
      : await addTask(payload as CreateTaskPayload);
    if (result) void refreshStats();
    return result;
  }

  async function handleToggleDone(task: Task) {
    await editTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' });
    void refreshStats();
  }

  async function handleConfirmDelete() {
    if (!taskPendingDelete) return;
    setIsDeleting(true);
    const success = await removeTask(taskPendingDelete.id);
    setIsDeleting(false);
    if (success) {
      setTaskPendingDelete(null);
      void refreshStats();
    }
  }

  function clearFilters() {
    setSearchInput('');
    setFilters({ status: undefined, priority: undefined, search: undefined });
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header onCreateClick={openCreateModal} />

      <div className="flex flex-1 flex-col sm:flex-row">
        <Sidebar
          stats={stats}
          activeStatus={filters.status}
          onStatusSelect={(status) =>
            setFilters({ status: status as typeof filters.status })
          }
        />

        <main className="flex-1 px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-3xl flex-col gap-5">
            <TaskFilterBar
              searchInput={searchInput}
              onSearchInputChange={setSearchInput}
              filters={filters}
              onFiltersChange={setFilters}
              onClear={clearFilters}
              hasActiveFilters={hasActiveFilters}
            />

            <TaskList
              tasks={tasks}
              isLoading={isLoading}
              hasActiveFilters={hasActiveFilters}
              onEdit={openEditModal}
              onDelete={setTaskPendingDelete}
              onToggleDone={handleToggleDone}
              onCreateClick={openCreateModal}
            />

            {meta && <Pagination meta={meta} onPageChange={(page) => setFilters({ page })} />}
          </div>
        </main>
      </div>

      <TaskModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        task={editingTask}
        onSubmit={handleFormSubmit}
        isSubmitting={isMutating}
      />

      <ConfirmDialog
        isOpen={Boolean(taskPendingDelete)}
        title="Delete task"
        description={`Are you sure you want to delete "${taskPendingDelete?.title}"? This can't be undone.`}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskPendingDelete(null)}
      />
    </div>
  );
}
