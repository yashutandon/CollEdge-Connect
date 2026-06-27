import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { TaskModel } from '../models/Task.model.js';
import { TaskPriority, TaskStatus } from '../types/task.types.js';
import { logger } from './logger.js';

const sampleTasks = [
  {
    title: 'Design database schema',
    description: 'Define the Task model fields, indexes, and validation rules.',
    status: TaskStatus.DONE,
    priority: TaskPriority.HIGH,
    tags: ['backend', 'database'],
  },
  {
    title: 'Build REST API endpoints',
    description: 'Implement CRUD routes for tasks with validation and error handling.',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    tags: ['backend', 'api'],
  },
  {
    title: 'Create task list UI',
    description: 'Build the main task list view with filtering and sorting.',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.MEDIUM,
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    tags: ['frontend', 'ui'],
  },
  {
    title: 'Add toast notifications',
    description: 'Show success/error toasts for create, update, and delete actions.',
    status: TaskStatus.TODO,
    priority: TaskPriority.LOW,
    tags: ['frontend'],
  },
  {
    title: 'Write API documentation',
    description: 'Document all endpoints, request/response shapes, and error codes.',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // overdue example
    tags: ['docs'],
  },
];

async function seed(): Promise<void> {
  await connectDatabase();
  await TaskModel.deleteMany({});
  await TaskModel.insertMany(sampleTasks);
  logger.info(`Seeded ${sampleTasks.length} tasks`);
  await disconnectDatabase();
}

seed().catch((error: unknown) => {
  logger.error('Seeding failed', { message: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
