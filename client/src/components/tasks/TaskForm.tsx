import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { InputField, SelectField, TextAreaField } from '../common/FormFields';
import { Button } from '../common/Button';
import { EMPTY_TASK_FORM, validateTaskForm, parseTags } from '../../utils/taskFormValidation';
import { TaskPriority, TaskStatus } from '../../types/task';
import type { CreateTaskPayload, Task, TaskFormValues, UpdateTaskPayload } from '../../types/task';
import type { TaskFormErrors } from '../../utils/taskFormValidation';
import { AppError } from '../../api/httpClient';

interface TaskFormProps {
  initialTask?: Task | null;
  onSubmit: (payload: CreateTaskPayload | UpdateTaskPayload) => Promise<Task | null>;
  onSuccess: () => void;
  isSubmitting: boolean;
}

function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    tags: task.tags.join(', '),
  };
}

export function TaskForm({ initialTask, onSubmit, onSuccess, isSubmitting }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(
    initialTask ? taskToFormValues(initialTask) : EMPTY_TASK_FORM,
  );
  const [errors, setErrors] = useState<TaskFormErrors>({});

  useEffect(() => {
    setValues(initialTask ? taskToFormValues(initialTask) : EMPTY_TASK_FORM);
    setErrors({});
  }, [initialTask]);

  function updateField<K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateTaskForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload: CreateTaskPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate ? new Date(`${values.dueDate}T00:00:00`).toISOString() : null,
      tags: parseTags(values.tags),
    };

    try {
      const result = await onSubmit(payload);
      if (result) onSuccess();
    } catch (error) {
      if (error instanceof AppError && error.fieldErrors) {
        const serverErrors: TaskFormErrors = {};
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if (field in values) {
            serverErrors[field as keyof TaskFormValues] = messages[0];
          }
        }
        setErrors(serverErrors);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <InputField
        label="Title"
        required
        value={values.title}
        onChange={(event) => updateField('title', event.target.value)}
        error={errors.title}
        placeholder="e.g. Write the project proposal"
        maxLength={120}
        autoFocus
      />

      <TextAreaField
        label="Description"
        value={values.description}
        onChange={(event) => updateField('description', event.target.value)}
        error={errors.description}
        placeholder="Add more detail about this task (optional)"
        maxLength={2000}
      />

      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Status"
          value={values.status}
          onChange={(event) => updateField('status', event.target.value as TaskFormValues['status'])}
        >
          <option value={TaskStatus.TODO}>To do</option>
          <option value={TaskStatus.IN_PROGRESS}>In progress</option>
          <option value={TaskStatus.DONE}>Done</option>
        </SelectField>

        <SelectField
          label="Priority"
          value={values.priority}
          onChange={(event) => updateField('priority', event.target.value as TaskFormValues['priority'])}
        >
          <option value={TaskPriority.LOW}>Low</option>
          <option value={TaskPriority.MEDIUM}>Medium</option>
          <option value={TaskPriority.HIGH}>High</option>
        </SelectField>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <InputField
          label="Due date"
          type="date"
          value={values.dueDate}
          onChange={(event) => updateField('dueDate', event.target.value)}
          error={errors.dueDate}
        />
        <InputField
          label="Tags"
          value={values.tags}
          onChange={(event) => updateField('tags', event.target.value)}
          error={errors.tags}
          placeholder="design, backend"
          hint={!errors.tags ? 'Comma-separated' : undefined}
        />
      </div>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="submit" isLoading={isSubmitting}>
          {initialTask ? 'Save changes' : 'Create task'}
        </Button>
      </div>
    </form>
  );
}
