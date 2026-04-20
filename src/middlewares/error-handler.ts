import { Request, Response } from 'express';
import { logger } from '@shared/utils/logger';
import { ERROR_CODES, ERROR_HTTP_STATUS, ErrorCode } from '@shared/constants/error-codes';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode?: number,
    public code?: ErrorCode,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode || (code ? ERROR_HTTP_STATUS[code] : 500);
    this.code = code || ERROR_CODES.INTERNAL_SERVER_ERROR;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(err: Error | AppError, req: Request, res: Response): void {
  const statusCode = (err as AppError).statusCode || ERROR_HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const code = (err as AppError).code || ERROR_CODES.INTERNAL_SERVER_ERROR;
  const details = (err as AppError).details;

  logger.error('Request error', {
    method: req.method,
    path: req.path,
    statusCode,
    code,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    details,
  });

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message: err.message,
      details:
        process.env.NODE_ENV === 'development'
          ? details
            ? { ...details, stack: err.stack }
            : { stack: err.stack }
          : details,
      timestamp: new Date().toISOString(),
    },
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  logger.warn('Route not found', {
    method: req.method,
    path: req.path,
  });

  res.status(ERROR_HTTP_STATUS.NOT_FOUND).json({
    success: false,
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`,
      timestamp: new Date().toISOString(),
    },
  });
}
