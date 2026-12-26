import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";

import { DateStr } from "./common";

void DateStr;

export const Expense = z.object({
  id: z.string(),
  amount: z.number(),
  category: z.string(),
  note: z.string(),
  spentOn: z.string(),
  createdAt: z.string(),
});

export const ExpenseCreate = z.object({
  amount: z.number().positive().max(100000000),
  category: z.string().trim().min(1).max(60).default("Other"),
  note: z.string().max(300).default(""),
  spentOn: DateStr,
});

export const ExpenseUpdate = z.object({
  id: z.uuid(),
  amount: z.number().positive().max(100000000).optional(),
  category: z.string().trim().min(1).max(60).optional(),
  note: z.string().max(300).optional(),
  spentOn: DateStr.optional(),
});

export function toExpense(row: Tables<"expenses">) {
  return {
    id: row.id,
    amount: row.amount,
    category: row.category,
    note: row.note,
    spentOn: row.spent_on,
    createdAt: row.created_at,
  };
}
