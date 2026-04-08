import { NextFunction, Request, Response } from 'express';
import { logger } from '../utils/logger';

export class AppError extends Error {
  statusCode: number;

  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  const error = new AppError(`Route not found - ${req.originalUrl}`, 404);
  next(error);
};

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const customError = err as Error & { statusCode?: number; code?: string };
  let statusCode = err instanceof AppError ? err.statusCode : customError.statusCode || 500;
  let message = err.message || 'Server Error';

  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  const mongooseError = err as Error & {
    name?: string;
    code?: number;
    keyValue?: Record<string, unknown>;
    errors?: Record<string, { message: string }>;
  };

  if (mongooseError.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  if (mongooseError.code === 11000 && mongooseError.keyValue) {
    const field = Object.keys(mongooseError.keyValue)[0] || 'Field';
    statusCode = 400;
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  if (mongooseError.name === 'ValidationError' && mongooseError.errors) {
    statusCode = 400;
    message = Object.values(mongooseError.errors)
      .map((e) => e.message)
      .join(', ');
  }

  if (mongooseError.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please login again.';
  }

  if (mongooseError.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired. Please login again.';
  }

  if (customError.name === 'MulterError') {
    statusCode = 400;

    if (customError.code === 'LIMIT_FILE_SIZE') {
      message = 'File too large. Maximum allowed size is 5MB per file.';
    } else if (customError.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded.';
    } else if (customError.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field in upload request.';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      error: err,
    }),
  });
};

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Backward-compatible alias for older imports.
export const errorMiddleware = errorHandler;
