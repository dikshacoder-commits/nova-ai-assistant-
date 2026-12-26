import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Application, ApplicationCreate, toApplication } from "@/lib/api-schemas/applications";

export const Route = createFileRoute("/api/public/applications")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listApplications",
        output: z.object({ items: z.array(Application) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("job_applications")
            .select("*")
            .order("applied_on", { ascending: false })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toApplication) };
        },
      }),
      apiPost({
        name: "createApplication",
        input: ApplicationCreate,
        output: Application,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("job_applications")
            .insert({
              company: input.company,
              role: input.role,
              kind: input.kind,
              status: input.status,
              applied_on: input.appliedOn,
              notes: input.notes,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toApplication(data);
        },
      }),
    ),
  },
});
