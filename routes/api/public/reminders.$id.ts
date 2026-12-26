import { createFileRoute } from "@tanstack/react-router";

import { apiDelete, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { IdInput, Ok } from "@/lib/api-schemas/common";
import { Reminder, ReminderUpdate, toReminder } from "@/lib/api-schemas/reminders";

export const Route = createFileRoute("/api/public/reminders/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateReminder",
        input: ReminderUpdate,
        output: Reminder,
        handler: async ({ input, supabase }) => {
          const { id, ...rest } = input;
          const patch: TablesUpdate<"reminders"> = withoutUndefined({
            title: rest.title,
            remind_at: rest.remindAt,
            done: rest.done,
          });
          
          const { data, error } = await supabase.from("reminders").update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return toReminder(data);
        },
      }),
      apiDelete({
        name: "deleteReminder",
        input: IdInput,
        output: Ok,
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("reminders").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
