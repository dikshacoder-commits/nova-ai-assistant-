import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Subject, SubjectCreate, toSubject } from "@/lib/api-schemas/subjects";

export const Route = createFileRoute("/api/public/subjects")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSubjects",
        output: z.object({ items: z.array(Subject) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("subjects")
            .select("*")
            .order("created_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toSubject) };
        },
      }),
      apiPost({
        name: "createSubject",
        input: SubjectCreate,
        output: Subject,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("subjects")
            .insert({
              name: input.name,
              exam_date: input.examDate,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toSubject(data);
        },
      }),
    ),
  },
});
