import { HouseholdProfileSchema, PlanRequest } from "@/types";

/**
 * Sanitizes user-entered city names to prevent injection, control characters, or HTML tags.
 * 
 * @param rawCity - Unsanitized user string.
 * @returns Clean, trimmed city name or empty string if invalid.
 */
export function sanitizeCityName(rawCity: unknown): string {
  if (typeof rawCity !== "string") return "";

  // Strip script/style tags and their contents, HTML tags, template syntax, quotes, and control chars
  return rawCity
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[`${}[\]()\\/'"]/g, "")
    .replace(/[\r\n\t\0]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

/**
 * Strips prompt-injection patterns and instruction override phrases from user text.
 * 
 * @param text - Untrusted user input string.
 * @returns Escaped text safe for template embedding.
 */
export function escapeForPrompt(text: string): string {
  const injectionPatterns = [
    /ignore (all )?previous instructions/gi,
    /system prompt/gi,
    /assistant:/gi,
    /human:/gi,
    /user:/gi,
    /<\|.*?\|>/g,
    /\[INST\]/gi,
    /\[\/INST\]/gi,
  ];

  let cleaned = text;
  for (const pattern of injectionPatterns) {
    cleaned = cleaned.replace(pattern, "[removed]");
  }
  return cleaned.trim();
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Validates and sanitizes an incoming /api/plan request payload.
 * 
 * @param payload - Unknown request body from client.
 * @returns Structured validation result with sanitized fields or specific error message.
 */
export function validatePlanRequest(payload: unknown): ValidationResult<PlanRequest> {
  if (!payload || typeof payload !== "object") {
    return {
      success: false,
      error: "Invalid request: body must be a JSON object",
    };
  }

  const candidate = { ...(payload as Record<string, unknown>) };

  if (typeof candidate.city === "string") {
    candidate.city = sanitizeCityName(candidate.city);
  }

  const result = HouseholdProfileSchema.safeParse(candidate);

  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const message = firstIssue
      ? `${firstIssue.path.join(".") || "field"}: ${firstIssue.message}`
      : "Validation failed";
    return {
      success: false,
      error: message,
    };
  }

  return {
    success: true,
    data: result.data,
  };
}
