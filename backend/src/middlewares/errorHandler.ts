import type { Context, ErrorHandler, NotFoundHandler } from 'hono';
import { ZodError } from 'zod';
import { AppError, sendError, type ValidationDetail } from '../errors/appError.js';

function mapZodIssues(error: ZodError): ValidationDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.map(String).join('.') : 'body',
    reason: issue.message,
  }));
}

export function createErrorHandler(isProduction: boolean): ErrorHandler {
  return (err: Error, c: Context) => {
    if (err instanceof AppError) {
      return sendError(c, err.statusCode, err.errorCode, err.message, err.details);
    }

    if (err instanceof ZodError) {
      return sendError(
        c,
        422,
        'VALIDATION_ERROR',
        'Input yang dikirim tidak valid.',
        mapZodIssues(err),
      );
    }

    if (err instanceof SyntaxError) {
      return sendError(c, 400, 'INVALID_JSON', 'Format JSON pada request tidak valid.');
    }

    if (!isProduction) {
      console.error('[Unhandled Error]', err);
    } else {
      console.error('[Unhandled Error]', err.message);
    }

    return sendError(
      c,
      500,
      'INTERNAL_SERVER_ERROR',
      'Terjadi kesalahan internal pada server.',
    );
  };
}

export const notFoundHandler: NotFoundHandler = (c: Context) => {
  return sendError(
    c,
    404,
    'ROUTE_NOT_FOUND',
    `Endpoint ${c.req.method} ${c.req.path} tidak ditemukan.`,
  );
};
