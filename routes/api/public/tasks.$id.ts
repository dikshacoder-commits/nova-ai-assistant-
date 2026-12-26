import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Task, TaskUpdate, toTask } from "@/lib/api-schemas/tasks";

export const Route = createFileRoute("/api/public/tasks/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateTask",
        input: TaskUpdate,
        output: Task,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"tasks"> = withoutUndefined({
            title: rest.title,
            kind: rest.kind,
            subject_id: rest.subjectId,
            due_date: rest.dueDate,
            minutes: rest.minutes,
            done: rest.done,
          });
          if (rest.done !== undefined) patch.done_at = rest.done ? new Date().toISOString() : null;
          const { data, error } = await supabase.from("tasks").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toTask(data);
        },
      }),
      apiDelete({
        name: "deleteTask",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("tasks").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
