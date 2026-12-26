import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Goal, GoalCreate, toGoal } from "@/lib/api-schemas/goals";

export const Route = createFileRoute("/api/public/goals")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listGoals",
        output: z.object({ items: z.array(Goal) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("goals")
            .select("*")
            .order("created_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toGoal) };
        },
      }),
      apiPost({
        name: "createGoal",
        input: GoalCreate,
        output: Goal,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("goals")
            .insert({
              title: input.title,
              deadline: input.deadline,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toGoal(data);
        },
      }),
    ),
  },
});
