import { Type, type Schema } from "@google/genai";
import { z } from "zod";

function withDescription(schema: Schema, zodSchema: z.ZodType<unknown>): Schema {
  return zodSchema.description
    ? { ...schema, description: zodSchema.description }
    : schema;
}

function convertObjectSchema(zodSchema: z.ZodObject<z.ZodRawShape>): Schema {
  const shape = zodSchema.shape as Record<string, z.ZodType<unknown>>;
  const properties: Record<string, Schema> = {};
  const required: string[] = [];

  for (const [key, fieldSchema] of Object.entries(shape)) {
    properties[key] = zodToGeminiSchema(fieldSchema);
    const isOptional =
      fieldSchema instanceof z.ZodOptional || fieldSchema instanceof z.ZodNullable;
    if (!isOptional) {
      required.push(key);
    }
  }

  return withDescription({ type: Type.OBJECT, properties, required }, zodSchema);
}

function convertPrimitiveSchema(zodSchema: z.ZodType<unknown>): Schema | null {
  if (zodSchema instanceof z.ZodString) {
    return withDescription({ type: Type.STRING }, zodSchema);
  }
  if (zodSchema instanceof z.ZodNumber) {
    const isInt = zodSchema._def.checks.some((check) => check.kind === "int");
    return withDescription({ type: isInt ? Type.INTEGER : Type.NUMBER }, zodSchema);
  }
  if (zodSchema instanceof z.ZodBoolean) {
    return withDescription({ type: Type.BOOLEAN }, zodSchema);
  }
  if (zodSchema instanceof z.ZodEnum) {
    const values = zodSchema._def.values.map((v: unknown) => String(v));
    return withDescription({ type: Type.STRING, enum: values }, zodSchema);
  }
  return null;
}

/**
 * Converts a canonical Zod schema into a Google Gemini `responseSchema` object
 * so Zod schemas, TypeScript types, and Gemini structured output schemas share
 * a single source of truth.
 */
export function zodToGeminiSchema(zodSchema: z.ZodType<unknown>): Schema {
  if (zodSchema instanceof z.ZodDefault) {
    return zodToGeminiSchema(zodSchema.removeDefault());
  }

  if (zodSchema instanceof z.ZodOptional || zodSchema instanceof z.ZodNullable) {
    return {
      ...zodToGeminiSchema(zodSchema.unwrap()),
      nullable: true,
    };
  }

  const primitive = convertPrimitiveSchema(zodSchema);
  if (primitive) {
    return primitive;
  }

  if (zodSchema instanceof z.ZodArray) {
    return withDescription(
      { type: Type.ARRAY, items: zodToGeminiSchema(zodSchema.element) },
      zodSchema
    );
  }

  if (zodSchema instanceof z.ZodObject) {
    return convertObjectSchema(zodSchema);
  }

  throw new Error(
    `Unsupported Zod schema type for Gemini conversion: ${zodSchema.constructor.name}`
  );
}
