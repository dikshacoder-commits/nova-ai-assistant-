import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Expense, ExpenseUpdate, toExpense } from "@/lib/api-schemas/expenses";

export const Route = createFileRoute("/api/public/expenses/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateExpense",
        input: ExpenseUpdate,
        output: Expense,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"expenses"> = withoutUndefined({
            amount: rest.amount,
            category: rest.category,
            note: rest.note,
            spent_on: rest.spentOn,
          });
          
          const { data, error } = await supabase.from("expenses").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toExpense(data);
        },
      }),
      apiDelete({
        name: "deleteExpense",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("expenses").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
