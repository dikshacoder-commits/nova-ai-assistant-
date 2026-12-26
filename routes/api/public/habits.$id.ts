import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Habit, HabitUpdate, toHabit } from "@/lib/api-schemas/habits";

export const Route = createFileRoute("/api/public/habits/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateHabit",
        input: HabitUpdate,
        output: Habit,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"habits"> = withoutUndefined({
            name: rest.name,
          });
          
          const { data, error } = await supabase.from("habits").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toHabit(data);
        },
      }),
      apiDelete({
        name: "deleteHabit",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("habits").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
