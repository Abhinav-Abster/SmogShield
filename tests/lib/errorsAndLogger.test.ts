import { describe, it, expect, vi } from "vitest";
import {
  ConfigurationError,
  ExternalServiceError,
  NotFoundError,
  RateLimitError,
  SchemaValidationError,
  TimeoutError,
  ValidationError,
  toSafeErrorResponse,
} from "@/lib/errors";
import { logger } from "@/lib/logger";

describe("typed errors and safe error mapping", () => {
  it("maps AppError subclasses to expected HTTP status codes", () => {
    expect(toSafeErrorResponse(new ValidationError("bad input"))).toEqual({
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "bad input",
    });

    expect(toSafeErrorResponse(new NotFoundError("missing city"))).toEqual({
      statusCode: 404,
      code: "NOT_FOUND",
      message: "missing city",
    });

    expect(toSafeErrorResponse(new RateLimitError(42))).toEqual({
      statusCode: 429,
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests. Please try again in 42 seconds.",
      retryAfterSeconds: 42,
    });

    expect(toSafeErrorResponse(new ConfigurationError("no key"))).toEqual({
      statusCode: 500,
      code: "CONFIGURATION_ERROR",
      message: "no key",
    });

    expect(
      toSafeErrorResponse(new ExternalServiceError("upstream down", "raw secret url"))
    ).toEqual({
      statusCode: 502,
      code: "EXTERNAL_SERVICE_ERROR",
      message: "upstream down",
    });

    expect(toSafeErrorResponse(new SchemaValidationError("bad shape"))).toEqual({
      statusCode: 502,
      code: "SCHEMA_VALIDATION_ERROR",
      message: "bad shape",
    });

    expect(toSafeErrorResponse(new TimeoutError("timed out"))).toEqual({
      statusCode: 504,
      code: "TIMEOUT_ERROR",
      message: "timed out",
    });
  });

  it("suppresses raw details of unknown non-AppError exceptions", () => {
    const result = toSafeErrorResponse(
      new Error("ECONNREFUSED secret-internal-host:5432")
    );
    expect(result).toEqual({
      statusCode: 500,
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred",
    });
  });
});

describe("structured logger redaction", () => {
  it("redacts sensitive keys from logged context", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    logger.error("test_event", {
      apiKey: "super-secret-key",
      nested: { authToken: "abc", safeField: "ok" },
    });

    expect(spy).toHaveBeenCalledTimes(1);
    const logged = String(spy.mock.calls[0]?.[0] ?? "");
    expect(logged).not.toContain("super-secret-key");
    expect(logged).not.toContain("abc");
    expect(logged).toContain("[REDACTED]");
    expect(logged).toContain("ok");

    spy.mockRestore();
  });
});
