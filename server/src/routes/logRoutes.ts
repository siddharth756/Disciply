import { Router } from 'express';
import {
  deleteLogHandler,
  queryLogsHandler,
  upsertLogHandler,
} from '../controllers/logController.js';
import { requireAuth } from '../middleware/auth.js';

export const habitLogRouter = Router();
habitLogRouter.use(requireAuth);
habitLogRouter.put('/:id/logs/:date', upsertLogHandler);
habitLogRouter.delete('/:id/logs/:date', deleteLogHandler);

export const logRouter = Router();
logRouter.use(requireAuth);
logRouter.get('/', queryLogsHandler);
