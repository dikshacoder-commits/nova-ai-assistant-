import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Reminder = z.object({
  id: z.string(),
  title: z.string(),
  remindAt: z.string(),
  done: z.boolean(),
  createdAt: z.string(),
});

export const ReminderCreate = z.object({
  title: z.string().trim().min(1).max(200),
  remindAt: z.iso.datetime({ offset: true }),
  done: z.boolean().default(false),
});

export const ReminderUpdate = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  remindAt: z.iso.datetime({ offset: true }).optional(),
  done: z.boolean().optional(),
});

export function toReminder(row: Tables<"reminders">) {
  return {
    id: row.id,
    title: row.title,
    remindAt: row.remind_at,
    done: row.done,
    createdAt: row.created_at,
  };
}
