import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export type ErrorCode =
  | 'INVALID_JSON'
  | 'MISSING_DOWNLOAD_TOKEN'
  | 'INVALID_OR_EXPIRED_TOKEN'
  | 'SHORT_URL_NOT_FOUND'
  | 'MEDIA_NOT_FOUND'
  | 'ALIAS_ALREADY_TAKEN'
  | 'VALIDATION_ERROR'
  | 'INVALID_URL'
  | 'INVALID_ALIAS'
  | 'RESERVED_ALIAS'
  | 'INVALID_PLATFORM_URL'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'RATE_LIMIT_EXCEEDED'
  | 'PAYLOAD_TOO_LARGE'
  | 'UPSTREAM_EXTRACTION_FAILED'
  | 'UPSTREAM_STREAM_FAILED'
  | 'DOWNLOADER_ENGINE_UNAVAILABLE'
  | 'SERVER_BUSY'
  | 'ROUTE_NOT_FOUND'
  | 'INTERNAL_SERVER_ERROR';

export interface ValidationDetail {
  field: string;
  reason: string;
}

export interface SuccessEnvelope<T> {
  code: number;
  status: 'success';
  message: string;
  data: T;
}

export interface ErrorEnvelope {
  code: number;
  status: 'error';
  errorCode: ErrorCode;
  message: string;
  details: ValidationDetail[] | null;
}

export class AppError extends Error {
  public readonly statusCode: ContentfulStatusCode;
  public readonly errorCode: ErrorCode;
  public readonly details: ValidationDetail[] | null;

  constructor(
    statusCode: ContentfulStatusCode,
    errorCode: ErrorCode,
    message: string,
    details: ValidationDetail[] | null = null,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export function sendSuccess<T>(
  c: Context,
  data: T,
  message: string,
  status: ContentfulStatusCode = 200,
) {
  const payload: SuccessEnvelope<T> = {
    code: status,
    status: 'success',
    message,
    data,
  };
  return c.json(payload, status);
}

export function sendError(
  c: Context,
  status: ContentfulStatusCode,
  errorCode: ErrorCode,
  message: string,
  details: ValidationDetail[] | null = null,
) {
  const payload: ErrorEnvelope = {
    code: status,
    status: 'error',
    errorCode,
    message,
    details,
  };
  return c.json(payload, status);
}
