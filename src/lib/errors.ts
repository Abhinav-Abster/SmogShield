export type ErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "RATE_LIMIT_EXCEEDED"
  | "CONFIGURATION_ERROR"
  | "EXTERNAL_SERVICE_ERROR"
  | "SCHEMA_VALIDATION_ERROR"
  | "TIMEOUT_ERROR"
  | "INTERNAL_ERROR";

export interface SafeErrorInfo {
  statusCode: number;
  code: ErrorCode;
  message: string;
  retryAfterSeconds?: number;
}

/**
 * Base application error with explicit HTTP status code and safe public message.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  readonly publicMessage: string;
  readonly retryAfterSeconds?: number;

  constructor(options: {
    code: ErrorCode;
    statusCode: number;
    publicMessage: string;
    internalMessage?: string;
    retryAfterSeconds?: number;
    cause?: unknown;
  }) {
    super(options.internalMessage ?? options.publicMessage, {
      cause: options.cause,
    });
    this.name = new.target.name;
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.publicMessage = options.publicMessage;
    if (options.retryAfterSeconds !== undefined) {
      this.retryAfterSeconds = options.retryAfterSeconds;
    }
  }
}

export class ValidationError extends AppError {
  constructor(message: string, cause?: unknown) {
    super({
      code: "VALIDATION_ERROR",
      statusCode: 400,
      publicMessage: message,
      cause,
    });
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, cause?: unknown) {
    super({
      code: "NOT_FOUND",
      statusCode: 404,
      publicMessage: message,
      cause,
    });
  }
}

export class RateLimitError extends AppError {
  constructor(retryAfterSeconds: number) {
    super({
      code: "RATE_LIMIT_EXCEEDED",
      statusCode: 429,
      publicMessage: `Too many requests. Please try again in ${retryAfterSeconds} seconds.`,
      retryAfterSeconds,
    });
  }
}

export class ConfigurationError extends AppError {
  constructor(message: string) {
    super({
      code: "CONFIGURATION_ERROR",
      statusCode: 500,
      publicMessage: message,
    });
  }
}

export class ExternalServiceError extends AppError {
  constructor(publicMessage: string, internalMessage?: string, cause?: unknown) {
    super({
      code: "EXTERNAL_SERVICE_ERROR",
      statusCode: 502,
      publicMessage,
      internalMessage,
      cause,
    });
  }
}

export class SchemaValidationError extends AppError {
  constructor(publicMessage: string, internalMessage?: string, cause?: unknown) {
    super({
      code: "SCHEMA_VALIDATION_ERROR",
      statusCode: 502,
      publicMessage,
      internalMessage,
      cause,
    });
  }
}

export class TimeoutError extends AppError {
  constructor(publicMessage: string, cause?: unknown) {
    super({
      code: "TIMEOUT_ERROR",
      statusCode: 504,
      publicMessage,
      cause,
    });
  }
}

/**
 * Converts unknown errors into safe, non-leaking HTTP response metadata.
 */
export function toSafeErrorResponse(err: unknown): SafeErrorInfo {
  if (err instanceof AppError) {
    const info: SafeErrorInfo = {
      statusCode: err.statusCode,
      code: err.code,
      message: err.publicMessage,
    };
    if (err.retryAfterSeconds !== undefined) {
      info.retryAfterSeconds = err.retryAfterSeconds;
    }
    return info;
  }

  return {
    statusCode: 500,
    code: "INTERNAL_ERROR",
    message: "An unexpected server error occurred",
  };
}
