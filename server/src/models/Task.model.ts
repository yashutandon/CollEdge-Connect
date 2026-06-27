import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { TaskPriority, TaskStatus } from '../types/task.types.js';

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: Object.values(TaskStatus),
      default: TaskStatus.TODO,
      index: true,
    },
    priority: {
      type: String,
      enum: Object.values(TaskPriority),
      default: TaskPriority.MEDIUM,
      index: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
      set: (tags: string[]) =>
        tags.map((tag) => tag.trim().toLowerCase()).filter((tag) => tag.length > 0),
    },
  },
  {
    timestamps: true, // adds createdAt / updatedAt automatically
    versionKey: false,
  },
);

// Compound index to make the common "filter by status + sort by due date" query fast.
taskSchema.index({ status: 1, dueDate: 1 });
// Text index to support keyword search across title/description.
taskSchema.index({ title: 'text', description: 'text' });

export type TaskAttributes = InferSchemaType<typeof taskSchema>;
export type TaskDocument = HydratedDocument<TaskAttributes>;

export const TaskModel = model<TaskAttributes>('Task', taskSchema);
