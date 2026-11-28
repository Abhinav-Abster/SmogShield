import { z } from "zod";
import { ExternalServiceError, SchemaValidationError, TimeoutError } from "./errors";

export interface FetchJsonOptions<S extends z.ZodTypeAny> {
  url: string;
  timeoutMs: number;
  schema: S;
  serviceName: string;
}

/**
 * Fetches JSON from an external HTTP endpoint with timeout protection
 * and runtime Zod schema validation.
 */
export async function fetchValidatedJson<S extends z.ZodTypeAny>(
  options: FetchJsonOptions<S>
): Promise<z.infer<S>> {
  const { url, timeoutMs, schema, serviceName } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new ExternalServiceError(
        `${serviceName} failed with status ${response.status}`,
        `${serviceName} HTTP ${response.status} from ${url}`
      );
    }

    let rawJson: unknown;
    try {
      rawJson = await response.json();
    } catch (err: unknown) {
      throw new ExternalServiceError(
        `${serviceName} returned invalid JSON`,
        `${serviceName} JSON parse failure`,
        err
      );
    }

    const parsed = schema.safeParse(rawJson);
    if (!parsed.success) {
      throw new SchemaValidationError(
        `${serviceName} returned an unexpected data format`,
        `${serviceName} schema validation failed: ${parsed.error.message}`,
        parsed.error
      );
    }

    return parsed.data;
  } catch (err: unknown) {
    if (
      err instanceof ExternalServiceError ||
      err instanceof SchemaValidationError ||
      err instanceof TimeoutError
    ) {
      throw err;
    }

    if (err instanceof Error && err.name === "AbortError") {
      throw new TimeoutError(`${serviceName} request timed out`, err);
    }

    throw new ExternalServiceError(
      `Failed to reach ${serviceName}`,
      err instanceof Error ? err.message : `${serviceName} network error`,
      err
    );
  } finally {
    clearTimeout(timer);
  }
}
