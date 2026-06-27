import type { TaskFormValues } from '../types/task';

export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

/**
 * Client-side validation mirrors the backend's zod rules so the user
 * gets instant feedback before a round-trip to the server, while the
 * server remains the source of truth (and re-validates everything).
 */
export function validateTaskForm(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {};

  const trimmedTitle = values.title.trim();
  if (trimmedTitle.length === 0) {
    errors.title = 'Title is required';
  } else if (trimmedTitle.length < 3) {
    errors.title = 'Title must be at least 3 characters';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Title cannot exceed 120 characters';
  }

  if (values.description.length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters';
  }

  if (values.dueDate) {
    const parsed = new Date(values.dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = 'Enter a valid date';
    }
  }

  const tagList = values.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (tagList.length > 10) {
    errors.tags = 'A task can have at most 10 tags';
  } else if (tagList.some((tag) => tag.length > 30)) {
    errors.tags = 'Each tag must be 30 characters or fewer';
  }

  return errors;
}

export function parseTags(rawTags: string): string[] {
  return rawTags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export const EMPTY_TASK_FORM: TaskFormValues = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  tags: '',
};
