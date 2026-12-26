import { z } from "zod/v4";

export const DateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-31");
export const Ok = z.object({ ok: z.boolean() });
export const IdInput = z.object({ id: z.uuid() });
