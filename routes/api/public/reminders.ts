import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Reminder, ReminderCreate, toReminder } from "@/lib/api-schemas/reminders";

export const Route = createFileRoute("/api/public/reminders")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listReminders",
        output: z.object({ items: z.array(Reminder) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("reminders")
            .select("*")
            .order("remind_at", { ascending: true })
            .order("id")
            .limit(500);
          if (error) throw error;
          return { items: data.map(toReminder) };
        },
      }),
      apiPost({
        name: "createReminder",
        input: ReminderCreate,
        output: Reminder,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("reminders")
            .insert({
              title: input.title,
              remind_at: input.remindAt,
              done: input.done,
            })
            .select("*")
            .single();
          if (error) throw error;
          return toReminder(data);
        },
      }),
    ),
  },
});
