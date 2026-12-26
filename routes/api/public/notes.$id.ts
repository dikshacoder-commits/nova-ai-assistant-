import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Note, NoteUpdate, toNote } from "@/lib/api-schemas/notes";

export const Route = createFileRoute("/api/public/notes/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateNote",
        input: NoteUpdate,
        output: Note,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"notes"> = withoutUndefined({
            title: rest.title,
            body: rest.body,
            bookmarked: rest.bookmarked,
          });
          patch.updated_at = new Date().toISOString();
          const { data, error } = await supabase.from("notes").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toNote(data);
        },
      }),
      apiDelete({
        name: "deleteNote",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("notes").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
