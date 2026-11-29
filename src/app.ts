import express, { type Application, type Request, type Response } from 'express';
import { loggerMiddleware } from './middlewares/logger.middleware.js';
import { authRoutes } from './routes/auth.routes.js';
import { bookRoutes } from './routes/book.routes.js';
import {
  errorHandler,
  notFoundHandler,
} from './middlewares/error.middleware.js';

export const createApp = (): Application => {
  const app = express();

  // Core middlewares
  app.use(express.json());
  app.use(loggerMiddleware);

  // Health check endpoint
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      status: 'UP',
      service: 'Library Book Management API',
      timestamp: new Date().toISOString(),
    });
  });

  // Mount API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/books', bookRoutes);

  // 404 Not Found handler for unmatched routes
  app.use(notFoundHandler);

  // Centralized error handling middleware
  app.use(errorHandler);

  return app;
};
