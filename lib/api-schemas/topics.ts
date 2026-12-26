import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Topic = z.object({
  id: z.string(),
  subjectId: z.string(),
  title: z.string(),
  completed: z.boolean(),
  difficult: z.boolean(),
  createdAt: z.string(),
});

export const TopicCreate = z.object({
  subjectId: z.uuid(),
  title: z.string().trim().min(1).max(200),
  completed: z.boolean().default(false),
  difficult: z.boolean().default(false),
});

export const TopicUpdate = z.object({
  id: z.uuid(),
  subjectId: z.uuid().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  completed: z.boolean().optional(),
  difficult: z.boolean().optional(),
});

export function toTopic(row: Tables<"topics">) {
  return {
    id: row.id,
    subjectId: row.subject_id,
    title: row.title,
    completed: row.completed,
    difficult: row.difficult,
    createdAt: row.created_at,
  };
}
