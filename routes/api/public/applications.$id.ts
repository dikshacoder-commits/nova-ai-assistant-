import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Application, ApplicationUpdate, toApplication } from "@/lib/api-schemas/applications";

export const Route = createFileRoute("/api/public/applications/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateApplication",
        input: ApplicationUpdate,
        output: Application,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"job_applications"> = withoutUndefined({
            company: rest.company,
            role: rest.role,
            kind: rest.kind,
            status: rest.status,
            applied_on: rest.appliedOn,
            notes: rest.notes,
          });
          
          const { data, error } = await supabase.from("job_applications").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toApplication(data);
        },
      }),
      apiDelete({
        name: "deleteApplication",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("job_applications").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
