import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const Conversation = z.object({ id: z.string(), title: z.string(), updatedAt: z.string() });

export const Route = createFileRoute("/api/public/conversations")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listConversations",
        output: z.object({ items: z.array(Conversation) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("conversations")
            .select("id, title, updated_at")
            .order("updated_at", { ascending: false })
            .limit(100);
          if (error) throw error;
          return { items: data.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updated_at })) };
        },
      }),
      apiPost({
        name: "createConversation",
        output: Conversation,
        handler: async ({ supabase }) => {
          const { data, error } = await supabase.from("conversations").insert({}).select("id, title, updated_at").single();
          if (error) throw error;
          return { id: data.id, title: data.title, updatedAt: data.updated_at };
        },
      }),
    ),
  },
});
