import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ApiResponse } from '../utils/ApiResponse';

export const validate = (schema: ZodSchema) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    return next();
  } catch (error) {
    if (error instanceof ZodError) {
      const flattenedErrors = error.flatten();
      const message = "Validation Error";
      return ApiResponse.error(res, message, 400, flattenedErrors.fieldErrors);
    }
    return ApiResponse.error(res, 'Internal server error', 500);
  }
};
