import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import type { Tables } from "@/integrations/supabase/types";
import { apiGet, apiHandlers, apiPut } from "@/lib/api-route";

const Profile = z.object({
  name: z.string(),
  education: z.string(),
  university: z.string(),
  course: z.string(),
  semester: z.number().nullable(),
  careerGoal: z.string(),
  dailyStudyHours: z.number(),
  learningStyle: z.string(),
  skills: z.array(z.string()),
  onboarded: z.boolean(),
});

const text = z.string().trim().max(200);
const ProfileInput = z.object({
  name: text.optional(),
  education: text.optional(),
  university: text.optional(),
  course: text.optional(),
  semester: z.number().int().min(1).max(20).nullable().optional(),
  careerGoal: z.string().trim().max(500).optional(),
  dailyStudyHours: z.number().min(0).max(24).optional(),
  learningStyle: text.optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(40).optional(),
  onboarded: z.boolean().optional(),
});

function toProfile(row: Tables<"profiles"> | null) {
  return {
    name: row?.name ?? "",
    education: row?.education ?? "",
    university: row?.university ?? "",
    course: row?.course ?? "",
    semester: row?.semester ?? null,
    careerGoal: row?.career_goal ?? "",
    dailyStudyHours: row?.daily_study_hours ?? 2,
    learningStyle: row?.learning_style ?? "",
    skills: row?.skills ?? [],
    onboarded: row?.onboarded ?? false,
  };
}

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProfile",
        output: Profile,
        handler: async ({ supabase }) => {
          const { data, error } = await supabase.from("profiles").select("*").maybeSingle();
          if (error) throw error;
          return toProfile(data);
        },
      }),
      apiPut({
        name: "saveProfile",
        input: ProfileInput,
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const { data: existing, error: readError } = await supabase.from("profiles").select("*").maybeSingle();
          if (readError) throw readError;
          const current = toProfile(existing);
          const { data, error } = await supabase
            .from("profiles")
            .upsert(
              {
                user_id: userId,
                name: input.name ?? current.name,
                education: input.education ?? current.education,
                university: input.university ?? current.university,
                course: input.course ?? current.course,
                semester: input.semester === undefined ? current.semester : input.semester,
                career_goal: input.careerGoal ?? current.careerGoal,
                daily_study_hours: input.dailyStudyHours ?? current.dailyStudyHours,
                learning_style: input.learningStyle ?? current.learningStyle,
                skills: input.skills ?? current.skills,
                onboarded: input.onboarded ?? current.onboarded,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "user_id" },
            )
            .select("*")
            .single();
          if (error) throw error;
          return toProfile(data);
        },
      }),
    ),
  },
});
