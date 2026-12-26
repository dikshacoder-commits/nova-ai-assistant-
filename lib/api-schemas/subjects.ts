import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Subject = z.object({
  id: z.string(),
  name: z.string(),
  examDate: z.string().nullable(),
  createdAt: z.string(),
});

export const SubjectCreate = z.object({
  name: z.string().trim().min(1).max(200),
  examDate: DateStr.nullable().default(null),
});

export const SubjectUpdate = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(200).optional(),
  examDate: DateStr.nullable().optional(),
});

export function toSubject(row: Tables<"subjects">) {
  return {
    id: row.id,
    name: row.name,
    examDate: row.exam_date,
    createdAt: row.created_at,
  };
}
