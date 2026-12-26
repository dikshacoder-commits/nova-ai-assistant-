import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Habit = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
});

export const HabitCreate = z.object({
  name: z.string().trim().min(1).max(200),
});

export const HabitUpdate = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(200).optional(),
});

export function toHabit(row: Tables<"habits">) {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
  };
}
