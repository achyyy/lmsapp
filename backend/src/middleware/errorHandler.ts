import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export interface AppError extends Error {
  statusCode?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || 500;
  const message =
    err.statusCode
      ? err.message
      : env.nodeEnv === 'development'
      ? err.message
      : 'Internal Server Error';

  if (statusCode === 500) {
    console.error('[Error]', err);
  }

  res.status(statusCode).json({ status: 'error', message });
}

export function createError(message: string, statusCode: number): AppError {
  const err: AppError = new Error(message);
  err.statusCode = statusCode;
  return err;
}
