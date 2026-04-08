import { Response } from 'express';

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> extends ApiSuccessResponse<T[]> {
  pagination: PaginationMeta;
}

export function ok<T>(data: T): ApiSuccessResponse<T> {
  return { success: true, data };
}

export function success<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode = 200
): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  } satisfies ApiSuccessResponse<T>);
}

export function created<T>(res: Response, data: T, message = 'Created'): Response {
  return success(res, data, message, 201);
}

export function paginated<T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta,
  message?: string
): Response {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  } satisfies PaginatedResponse<T>);
}

export function fail(
  res: Response,
  message: string,
  statusCode = 400,
  errors?: Record<string, unknown>
): Response {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  } satisfies ApiErrorResponse);
}
