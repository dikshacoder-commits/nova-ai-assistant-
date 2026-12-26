import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { DateStr } from "@/lib/api-schemas/common";

export const Route = createFileRoute("/api/public/habit-logs")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listHabitLogs",
        input: z.object({ from: DateStr }),
        output: z.object({ items: z.array(z.object({ habitId: z.string(), day: z.string() })) }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("habit_logs")
            .select("habit_id, day")
            .gte("day", input.from)
            .order("day")
            .limit(1000);
          if (error) throw error;
          return { items: data.map((r) => ({ habitId: r.habit_id, day: r.day })) };
        },
      }),
      apiPost({
        name: "setHabitDone",
        input: z.object({ habitId: z.uuid(), day: DateStr, done: z.boolean() }),
        output: z.object({ done: z.boolean() }),
        handler: async ({ input, supabase }) => {
          if (input.done) {
            const { error } = await supabase
              .from("habit_logs")
              .upsert({ habit_id: input.habitId, day: input.day }, { onConflict: "habit_id,day", ignoreDuplicates: true });
            if (error) throw error;
          } else {
            const { error } = await supabase.from("habit_logs").delete().eq("habit_id", input.habitId).eq("day", input.day);
            if (error) throw error;
          }
          return { done: input.done };
        },
      }),
    ),
  },
});
