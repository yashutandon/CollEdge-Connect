import { Router } from 'express';
import taskRoutes from './task.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

router.use('/tasks', taskRoutes);

export default router;
