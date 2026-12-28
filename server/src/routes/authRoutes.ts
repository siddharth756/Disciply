import { Router } from 'express';
import {
  deleteAccountHandler,
  loginHandler,
  logoutHandler,
  meHandler,
  registerHandler,
  updateSettingsHandler,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { loginRateLimitMiddleware } from '../middleware/rateLimit.js';

export const authRouter = Router();

authRouter.post('/register', registerHandler);
authRouter.post('/login', loginRateLimitMiddleware, loginHandler);
authRouter.post('/logout', logoutHandler);
authRouter.get('/me', requireAuth, meHandler);
authRouter.patch('/me', requireAuth, updateSettingsHandler);
authRouter.delete('/me', requireAuth, deleteAccountHandler);
