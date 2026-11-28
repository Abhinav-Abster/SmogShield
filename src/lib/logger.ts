type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN = /api[-_]?key|token|secret|password|authorization|cookie/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[truncated]";
  if (value === null || value === undefined) return value;
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        output[key] = "[REDACTED]";
      } else {
        output[key] = sanitizeValue(val, depth + 1);
      }
    }
    return output;
  }
  return String(value);
}

function writeLog(
  level: LogLevel,
  event: string,
  context?: Record<string, unknown>
): void {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(context ? { context: sanitizeValue(context) } : {}),
  };

  const serialized = JSON.stringify(payload);
  if (level === "error") {
    console.error(serialized);
  } else if (level === "warn") {
    console.warn(serialized);
  } else {
    console.info(serialized);
  }
}

export const logger = {
  info(event: string, context?: Record<string, unknown>): void {
    writeLog("info", event, context);
  },
  warn(event: string, context?: Record<string, unknown>): void {
    writeLog("warn", event, context);
  },
  error(event: string, context?: Record<string, unknown>): void {
    writeLog("error", event, context);
  },
};
