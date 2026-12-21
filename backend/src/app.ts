
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import passport from 'passport';

import { env } from './config/env';
import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware';
import { generalLimiter } from './middleware/rateLimit.middleware';
import apiRoutes from './routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security middleware
  app.use(helmet());

  // CORS configuration
  const allowedOrigins = env.CORS_ORIGIN
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (
          !origin ||
          allowedOrigins.includes('*') ||
          allowedOrigins.includes(origin)
        ) {
          callback(null, true);
        } else {
          callback(
            new Error(`CORS origin not allowed: ${origin}`)
          );
        }
      },
      credentials: true,
      methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
      ],
      allowedHeaders: [
        'Content-Type',
        'Authorization',
      ],
      optionsSuccessStatus: 204,
    })
  );

  // Logging
  if (env.NODE_ENV !== 'test') {
    app.use(
      morgan(
        env.NODE_ENV === 'production'
          ? 'combined'
          : 'dev'
      )
    );
  }

  // Request body parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(passport.initialize());

  // API routes
  app.use('/api', generalLimiter, apiRoutes);

  // Error handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
