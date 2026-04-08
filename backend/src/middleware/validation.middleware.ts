import { NextFunction, Request, Response } from 'express';
import { ValidationChain, validationResult } from 'express-validator';

export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors: Record<string, string> = {};
    errors.array().forEach((err: any) => {
      if (err.path) {
        extractedErrors[err.path] = err.msg;
      }
    });

    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors,
    });
    return;
  }

  next();
};

export const runValidation = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    await Promise.all(validations.map((validation) => validation.run(req)));
    validate(req, res, next);
  };
};

// Backward-compatible alias for older imports.
export const validationMiddleware = validate;
