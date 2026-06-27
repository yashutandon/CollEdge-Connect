import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createTaskSchema,
  taskIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/task.validator.js';

const router = Router();

router
  .route('/')
  .get(validate(taskQuerySchema, 'query'), taskController.getTasks)
  .post(validate(createTaskSchema, 'body'), taskController.createTask);

router.get('/stats', taskController.getTaskStats);

router
  .route('/:id')
  .get(validate(taskIdParamSchema, 'params'), taskController.getTask)
  .patch(
    validate(taskIdParamSchema, 'params'),
    validate(updateTaskSchema, 'body'),
    taskController.updateTask,
  )
  .delete(validate(taskIdParamSchema, 'params'), taskController.deleteTask);

export default router;
