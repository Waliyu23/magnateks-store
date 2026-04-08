import rateLimit from 'express-rate-limit';

const createLimiter = (options: {
  windowMs: number;
  max: number;
  message: string;
}) =>
  rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: options.message,
    },
  });

export const apiRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests. Please try again later.',
});

export const authRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts. Please try again in 15 minutes.',
});

export const strictRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Rate limit exceeded for this sensitive endpoint.',
});

// Backward-compatible default export name used by older code.
export const rateLimitMiddleware = apiRateLimiter;
