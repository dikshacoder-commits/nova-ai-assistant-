import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Expense, ExpenseCreate, toExpense } from "@/lib/api-schemas/expenses";

export const Route = createFileRoute("/api/public/expenses")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listExpenses",
        output: z.object({ items: z.array(Expense) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("expenses")
            .select("*")
            .order("spent_on", { ascending: false })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toExpense) };
        },
      }),
      apiPost({
        name: "createExpense",
        input: ExpenseCreate,
        output: Expense,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("expenses")
            .insert({
              amount: input.amount,
              category: input.category,
              note: input.note,
              spent_on: input.spentOn,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toExpense(data);
        },
      }),
    ),
  },
});
