import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Note = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  bookmarked: z.boolean(),
  createdAt: z.string(),
});

export const NoteCreate = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string().max(20000).default(""),
  bookmarked: z.boolean().default(false),
});

export const NoteUpdate = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  body: z.string().max(20000).optional(),
  bookmarked: z.boolean().optional(),
});

export function toNote(row: Tables<"notes">) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    bookmarked: row.bookmarked,
    createdAt: row.created_at,
  };
}
