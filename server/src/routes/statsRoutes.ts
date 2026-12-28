import { Router } from 'express';
import {
  habitDetailStatsHandler,
  overviewStatsHandler,
} from '../controllers/statsController.js';
import { requireAuth } from '../middleware/auth.js';

export const statsRouter = Router();

statsRouter.use(requireAuth);
statsRouter.get('/overview', overviewStatsHandler);
statsRouter.get('/habits/:id', habitDetailStatsHandler);
