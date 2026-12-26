import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Milestone, MilestoneUpdate, toMilestone } from "@/lib/api-schemas/milestones";

export const Route = createFileRoute("/api/public/milestones/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateMilestone",
        input: MilestoneUpdate,
        output: Milestone,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"goal_milestones"> = withoutUndefined({
            goal_id: rest.goalId,
            title: rest.title,
            done: rest.done,
          });
          
          const { data, error } = await supabase.from("goal_milestones").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toMilestone(data);
        },
      }),
      apiDelete({
        name: "deleteMilestone",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("goal_milestones").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
