import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Habit, HabitCreate, toHabit } from "@/lib/api-schemas/habits";

export const Route = createFileRoute("/api/public/habits")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listHabits",
        output: z.object({ items: z.array(Habit) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("habits")
            .select("*")
            .order("created_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toHabit) };
        },
      }),
      apiPost({
        name: "createHabit",
        input: HabitCreate,
        output: Habit,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("habits")
            .insert({
              name: input.name,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toHabit(data);
        },
      }),
    ),
  },
});
