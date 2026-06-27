import { Modal } from '../common/Modal';
import { TaskForm } from './TaskForm';
import type { CreateTaskPayload, Task, UpdateTaskPayload } from '../../types/task';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onSubmit: (payload: CreateTaskPayload | UpdateTaskPayload) => Promise<Task | null>;
  isSubmitting: boolean;
}

export function TaskModal({ isOpen, onClose, task, onSubmit, isSubmitting }: TaskModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit task' : 'New task'}>
      <TaskForm initialTask={task} onSubmit={onSubmit} onSuccess={onClose} isSubmitting={isSubmitting} />
    </Modal>
  );
}
