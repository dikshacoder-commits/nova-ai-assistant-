import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Subject, SubjectUpdate, toSubject } from "@/lib/api-schemas/subjects";

export const Route = createFileRoute("/api/public/subjects/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateSubject",
        input: SubjectUpdate,
        output: Subject,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"subjects"> = withoutUndefined({
            name: rest.name,
            exam_date: rest.examDate,
          });
          
          const { data, error } = await supabase.from("subjects").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toSubject(data);
        },
      }),
      apiDelete({
        name: "deleteSubject",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("subjects").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
