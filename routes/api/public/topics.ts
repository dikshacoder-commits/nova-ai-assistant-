import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Topic, TopicCreate, toTopic } from "@/lib/api-schemas/topics";

export const Route = createFileRoute("/api/public/topics")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTopics",
        output: z.object({ items: z.array(Topic) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("topics")
            .select("*")
            .order("created_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toTopic) };
        },
      }),
      apiPost({
        name: "createTopic",
        input: TopicCreate,
        output: Topic,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("topics")
            .insert({
              subject_id: input.subjectId,
              title: input.title,
              completed: input.completed,
              difficult: input.difficult,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toTopic(data);
        },
      }),
    ),
  },
});
