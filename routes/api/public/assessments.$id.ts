import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { levelName, scoreQuiz, type QuizQuestion } from "@/lib/scoring";

export const Route = createFileRoute("/api/public/assessments/$id")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "submitAssessment",
        input: z.object({ id: z.uuid(), answers: z.array(z.number().int().min(0).max(3).nullable()).max(20) }),
        output: z.object({
          score: z.number(),
          total: z.number(),
          percent: z.number(),
          level: z.string(),
          weakTopics: z.array(z.string()),
          topics: z.array(z.object({ topic: z.string(), correct: z.number(), total: z.number() })),
          review: z.array(
            z.object({
              question: z.string(),
              options: z.array(z.string()),
              correctIndex: z.number(),
              yourIndex: z.number().nullable(),
              explanation: z.string(),
            }),
          ),
        }),
        handler: async ({ input, supabase }) => {
          const { data: row, error } = await supabase
            .from("assessments")
            .select("skill, questions, completed_at")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!row) throw apiError(404, "Test not found");
          if (row.completed_at) throw apiError(409, "This test was already submitted.");
          const questions = row.questions as unknown as QuizQuestion[];
          const result = scoreQuiz(questions, input.answers);
          const now = new Date().toISOString();
          const saved = await supabase
            .from("assessments")
            .update({ answers: input.answers, score: result.score, weak_topics: result.weakTopics, completed_at: now })
            .eq("id", input.id);
          if (saved.error) throw saved.error;
          const skill = await supabase
            .from("skills")
            .upsert({ name: row.skill, level: result.percent, updated_at: now }, { onConflict: "user_id,name" });
          if (skill.error) throw skill.error;
          return {
            ...result,
            level: levelName(result.percent),
            review: questions.map((q, i) => ({
              question: q.question,
              options: q.options,
              correctIndex: q.correctIndex,
              yourIndex: input.answers[i] ?? null,
              explanation: q.explanation,
            })),
          };
        },
      }),
    ),
  },
});
