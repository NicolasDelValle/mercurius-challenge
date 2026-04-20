import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import path from 'path';
import { errorHandler, notFoundHandler } from '@/middlewares/error-handler';
import routes from '@/routes';
import { logger } from '@shared/utils/logger';

export function createApp(): Application {
  const app: Application = express();

  app.use(helmet());

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
      credentials: true,
    })
  );

  app.use(compression());

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use(express.static(path.join(__dirname, '../public')));

  app.use('/api', routes);

  app.use(notFoundHandler);

  app.use(errorHandler);

  logger.info('Express application configured');

  return app;
}
