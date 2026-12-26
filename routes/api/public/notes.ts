import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Note, NoteCreate, toNote } from "@/lib/api-schemas/notes";

export const Route = createFileRoute("/api/public/notes")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listNotes",
        output: z.object({ items: z.array(Note) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("notes")
            .select("*")
            .order("updated_at", { ascending: false })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toNote) };
        },
      }),
      apiPost({
        name: "createNote",
        input: NoteCreate,
        output: Note,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("notes")
            .insert({
              title: input.title,
              body: input.body,
              bookmarked: input.bookmarked,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toNote(data);
        },
      }),
    ),
  },
});
