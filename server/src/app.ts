import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import type { ApiError, HealthResponse } from '@proof/shared';
import { exportCsvHandler } from './controllers/logController.js';
import { requireAuth } from './middleware/auth.js';
import { originCheckMiddleware } from './middleware/originCheck.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { authRouter } from './routes/authRoutes.js';
import { habitRouter } from './routes/habitRoutes.js';
import { goalRouter } from './routes/goalRoutes.js';
import { habitLogRouter, logRouter } from './routes/logRoutes.js';
import { statsRouter } from './routes/statsRoutes.js';
import { AppError } from './utils/errors.js';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(requestIdMiddleware);
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());
  app.use(originCheckMiddleware);

  app.get('/api/health', (_req: Request, res: Response<HealthResponse>) => {
    res.json({
      status: 'ok',
      service: 'proof-api',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/habits', habitRouter);
  app.use('/api/goals', goalRouter);
  app.use('/api/habits', habitLogRouter);
  app.use('/api/logs', logRouter);
  app.use('/api/stats', statsRouter);
  app.get('/api/export.csv', requireAuth, exportCsvHandler);

  app.use((_req: Request, res: Response<ApiError>) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

  app.use((err: unknown, req: Request, res: Response<ApiError>, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details !== undefined ? { details: err.details } : {}),
        },
      });
      return;
    }

    if (process.env.NODE_ENV !== 'test') {
      console.error(
        JSON.stringify({
          level: 'error',
          requestId: req.requestId,
          message: err instanceof Error ? err.message : 'Unknown error',
        }),
      );
    }

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
    });
  });

  return app;
}
