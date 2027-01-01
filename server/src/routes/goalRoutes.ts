import { Router } from 'express';
import {
  createGoalHandler,
  deleteGoalHandler,
  listGoalsHandler,
  updateGoalHandler,
} from '../controllers/goalController.js';
import { requireAuth } from '../middleware/auth.js';

export const goalRouter = Router();
goalRouter.use(requireAuth);
goalRouter.get('/', listGoalsHandler);
goalRouter.post('/', createGoalHandler);
goalRouter.patch('/:id', updateGoalHandler);
goalRouter.delete('/:id', deleteGoalHandler);
