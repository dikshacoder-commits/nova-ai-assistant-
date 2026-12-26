import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Task, TaskCreate, toTask } from "@/lib/api-schemas/tasks";

export const Route = createFileRoute("/api/public/tasks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTasks",
        output: z.object({ items: z.array(Task) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("tasks")
            .select("*")
            .order("due_date", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toTask) };
        },
      }),
      apiPost({
        name: "createTask",
        input: TaskCreate,
        output: Task,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("tasks")
            .insert({
              title: input.title,
              kind: input.kind,
              subject_id: input.subjectId,
              due_date: input.dueDate,
              minutes: input.minutes,
              done: input.done,
              done_at: input.done ? new Date().toISOString() : null,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toTask(data);
        },
      }),
    ),
  },
});
