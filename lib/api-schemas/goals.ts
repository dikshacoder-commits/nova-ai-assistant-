import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Goal = z.object({
  id: z.string(),
  title: z.string(),
  deadline: z.string().nullable(),
  createdAt: z.string(),
});

export const GoalCreate = z.object({
  title: z.string().trim().min(1).max(200),
  deadline: DateStr.nullable().default(null),
});

export const GoalUpdate = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  deadline: DateStr.nullable().optional(),
});

export function toGoal(row: Tables<"goals">) {
  return {
    id: row.id,
    title: row.title,
    deadline: row.deadline,
    createdAt: row.created_at,
  };
}
