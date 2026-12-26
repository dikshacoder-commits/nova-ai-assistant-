import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Task = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.string(),
  subjectId: z.string().nullable(),
  dueDate: z.string(),
  minutes: z.number(),
  done: z.boolean(),
  doneAt: z.string().nullable(),
  createdAt: z.string(),
});

export const TaskCreate = z.object({
  title: z.string().trim().min(1).max(200),
  kind: z.enum(["study", "todo", "assignment"]).default("study"),
  subjectId: z.uuid().nullable().default(null),
  dueDate: DateStr,
  minutes: z.number().int().min(5).max(600).default(30),
  done: z.boolean().default(false),
});

export const TaskUpdate = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  kind: z.enum(["study", "todo", "assignment"]).optional(),
  subjectId: z.uuid().nullable().optional(),
  dueDate: DateStr.optional(),
  minutes: z.number().int().min(5).max(600).optional(),
  done: z.boolean().optional(),
});

export function toTask(row: Tables<"tasks">) {
  return {
    id: row.id,
    title: row.title,
    kind: row.kind,
    subjectId: row.subject_id,
    dueDate: row.due_date,
    minutes: row.minutes,
    done: row.done,
    doneAt: row.done_at,
    createdAt: row.created_at,
  };
}
