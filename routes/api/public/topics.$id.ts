import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Topic, TopicUpdate, toTopic } from "@/lib/api-schemas/topics";

export const Route = createFileRoute("/api/public/topics/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateTopic",
        input: TopicUpdate,
        output: Topic,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"topics"> = withoutUndefined({
            subject_id: rest.subjectId,
            title: rest.title,
            completed: rest.completed,
            difficult: rest.difficult,
          });
          
          const { data, error } = await supabase.from("topics").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toTopic(data);
        },
      }),
      apiDelete({
        name: "deleteTopic",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("topics").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
