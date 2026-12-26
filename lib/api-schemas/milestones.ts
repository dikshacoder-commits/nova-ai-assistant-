import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Milestone = z.object({
  id: z.string(),
  goalId: z.string(),
  title: z.string(),
  done: z.boolean(),
  createdAt: z.string(),
});

export const MilestoneCreate = z.object({
  goalId: z.uuid(),
  title: z.string().trim().min(1).max(200),
  done: z.boolean().default(false),
});

export const MilestoneUpdate = z.object({
  id: z.uuid(),
  goalId: z.uuid().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  done: z.boolean().optional(),
});

export function toMilestone(row: Tables<"goal_milestones">) {
  return {
    id: row.id,
    goalId: row.goal_id,
    title: row.title,
    done: row.done,
    createdAt: row.created_at,
  };
}
