import { Router } from 'express';
import {
  createHabitHandler,
  deleteHabitHandler,
  listHabitsHandler,
  updateHabitHandler,
} from '../controllers/habitController.js';
import { requireAuth } from '../middleware/auth.js';

export const habitRouter = Router();

habitRouter.use(requireAuth);
habitRouter.get('/', listHabitsHandler);
habitRouter.post('/', createHabitHandler);
habitRouter.patch('/:id', updateHabitHandler);
habitRouter.delete('/:id', deleteHabitHandler);
