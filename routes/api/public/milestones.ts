import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Milestone, MilestoneCreate, toMilestone } from "@/lib/api-schemas/milestones";

export const Route = createFileRoute("/api/public/milestones")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMilestones",
        output: z.object({ items: z.array(Milestone) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("goal_milestones")
            .select("*")
            .order("created_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toMilestone) };
        },
      }),
      apiPost({
        name: "createMilestone",
        input: MilestoneCreate,
        output: Milestone,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("goal_milestones")
            .insert({
              goal_id: input.goalId,
              title: input.title,
              done: input.done,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toMilestone(data);
        },
      }),
    ),
  },
});
