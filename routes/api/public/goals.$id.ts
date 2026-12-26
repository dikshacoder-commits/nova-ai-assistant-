import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Goal, GoalUpdate, toGoal } from "@/lib/api-schemas/goals";

export const Route = createFileRoute("/api/public/goals/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateGoal",
        input: GoalUpdate,
        output: Goal,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"goals"> = withoutUndefined({
            title: rest.title,
            deadline: rest.deadline,
          });
          
          const { data, error } = await supabase.from("goals").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toGoal(data);
        },
      }),
      apiDelete({
        name: "deleteGoal",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("goals").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
