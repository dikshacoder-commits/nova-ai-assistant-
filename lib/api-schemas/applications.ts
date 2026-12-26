import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Application = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  kind: z.string(),
  status: z.string(),
  appliedOn: z.string(),
  notes: z.string(),
  createdAt: z.string(),
});

export const ApplicationCreate = z.object({
  company: z.string().trim().min(1).max(200),
  role: z.string().max(200).default(""),
  kind: z.enum(["internship", "job"]).default("internship"),
  status: z.enum(["applied", "interview", "offer", "rejected"]).default("applied"),
  appliedOn: DateStr,
  notes: z.string().max(5000).default(""),
});

export const ApplicationUpdate = z.object({
  id: z.uuid(),
  company: z.string().trim().min(1).max(200).optional(),
  role: z.string().max(200).optional(),
  kind: z.enum(["internship", "job"]).optional(),
  status: z.enum(["applied", "interview", "offer", "rejected"]).optional(),
  appliedOn: DateStr.optional(),
  notes: z.string().max(5000).optional(),
});

export function toApplication(row: Tables<"job_applications">) {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    kind: row.kind,
    status: row.status,
    appliedOn: row.applied_on,
    notes: row.notes,
    createdAt: row.created_at,
  };
}
