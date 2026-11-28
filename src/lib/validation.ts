import { APP_CONFIG } from "@/config/constants";
import {
  HouseholdProfileSchema,
  type PlanRequest,
  type ValidationResult,
} from "@/types";

function stripTagBlocks(input: string, tagName: string): string {
  const openTag = `<${tagName}`;
  const closeTag = `</${tagName}>`;
  let result = input;
  let lower = result.toLowerCase();
  let start = lower.indexOf(openTag);

  while (start !== -1) {
    const end = lower.indexOf(closeTag, start);
    if (end === -1) {
      result = result.slice(0, start);
      break;
    }
    result = result.slice(0, start) + result.slice(end + closeTag.length);
    lower = result.toLowerCase();
    start = lower.indexOf(openTag);
  }
  return result;
}

function stripTags(input: string): string {
  let output = "";
  let inTag = false;
  for (const ch of input) {
    if (ch === "<") {
      inTag = true;
    } else if (ch === ">") {
      inTag = false;
    } else if (!inTag) {
      output += ch;
    }
  }
  return output;
}

/**
 * Sanitizes user-entered city names to prevent injection, control characters, or HTML tags.
 */
export function sanitizeCityName(rawCity: unknown): string {
  if (typeof rawCity !== "string") return "";

  const withoutScripts = stripTagBlocks(rawCity, "script");
  const withoutStyles = stripTagBlocks(withoutScripts, "style");
  const withoutTags = stripTags(withoutStyles);

  return withoutTags
    .replace(/[`${}[\]()\\/'"]/g, "")
    .replace(/[\r\n\t\0]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, APP_CONFIG.MAX_CITY_LENGTH);
}

/**
 * Strips prompt-injection patterns and instruction override phrases from user text.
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

/**
 * Validates and sanitizes an incoming /api/plan request payload.
 */
export function validatePlanRequest(payload: unknown): ValidationResult<PlanRequest> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      success: false,
      error: "Invalid request: body must be a JSON object",
    };
  }

  const candidate: Record<string, unknown> = { ...payload };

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
