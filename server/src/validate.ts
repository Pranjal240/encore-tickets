import type { z } from 'zod';
import { HttpError } from './errors.js';

/** Parses untrusted input, turning schema failures into a 400 that names each bad field. */
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const details: Record<string, string> = {};
  for (const issue of result.error.issues) {
    details[issue.path.join('.') || 'body'] ??= issue.message;
  }
  throw new HttpError(400, Object.values(details)[0]!, details);
}

/** Reads a numeric route parameter; anything else cannot name a record. */
export function parseId(value: unknown): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(404, 'Not found');
  return id;
}
