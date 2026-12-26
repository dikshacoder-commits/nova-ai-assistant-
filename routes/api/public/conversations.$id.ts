import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { novaText, type ChatTurn } from "@/lib/nova-ai.server";
import { buildNovaContext, NOVA_PERSONA } from "@/lib/nova-context.server";

const Message = z.object({ id: z.string(), role: z.string(), content: z.string(), createdAt: z.string() });

export const Route = createFileRoute("/api/public/conversations/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getConversation",
        input: IdInput,
        output: z.object({ id: z.string(), title: z.string(), messages: z.array(Message) }),
        handler: async ({ input, supabase }) => {
          const [conversation, messages] = await Promise.all([
            supabase.from("conversations").select("id, title").eq("id", input.id).maybeSingle(),
            supabase
              .from("messages")
              .select("id, role, content, created_at")
              .eq("conversation_id", input.id)
              .order("created_at")
              .limit(500),
          ]);
          if (conversation.error) throw conversation.error;
          if (!conversation.data) throw apiError(404, "Chat not found");
          if (messages.error) throw messages.error;
          return {
            ...conversation.data,
            messages: messages.data.map((m) => ({ id: m.id, role: m.role, content: m.content, createdAt: m.created_at })),
          };
        },
      }),
      apiPost({
        name: "sendNovaMessage",
        input: z.object({ id: z.uuid(), content: z.string().trim().min(1).max(4000) }),
        output: z.object({ title: z.string(), userMessage: Message, reply: Message }),
        handler: async ({ input, supabase }) => {
          const { data: conversation, error } = await supabase
            .from("conversations")
            .select("id, title")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!conversation) throw apiError(404, "Chat not found");
          const history = await supabase
            .from("messages")
            .select("role, content")
            .eq("conversation_id", input.id)
            .order("created_at")
            .limit(200);
          if (history.error) throw history.error;
          const turns: ChatTurn[] = history.data.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          }));
          turns.push({ role: "user", content: input.content });
          const context = await buildNovaContext(supabase);
          const answer = await novaText(`${NOVA_PERSONA}\n\nSaved data for this person:\n${context}`, turns);
          const base = Date.now();
          const saved = await supabase
            .from("messages")
            .insert([
              { conversation_id: input.id, role: "user", content: input.content, created_at: new Date(base).toISOString() },
              { conversation_id: input.id, role: "assistant", content: answer, created_at: new Date(base + 1).toISOString() },
            ])
            .select("id, role, content, created_at")
            .order("created_at");
          if (saved.error) throw saved.error;
          const [userRow, replyRow] = saved.data;
          if (!userRow || !replyRow) throw apiError(500, "Could not save the chat");
          const title = history.data.length === 0 ? input.content.slice(0, 60) : conversation.title;
          const touched = await supabase
            .from("conversations")
            .update({ title, updated_at: new Date().toISOString() })
            .eq("id", input.id);
          if (touched.error) throw touched.error;
          const out = (m: typeof userRow) => ({ id: m.id, role: m.role, content: m.content, createdAt: m.created_at });
          return { title, userMessage: out(userRow), reply: out(replyRow) };
        },
      }),
      apiDelete({
        name: "deleteConversation",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("conversations").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
