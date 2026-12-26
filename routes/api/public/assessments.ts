import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { novaJson } from "@/lib/nova-ai.server";

const Generated = z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        correctIndex: z.number().int().min(0).max(3),
        topic: z.string(),
        explanation: z.string(),
      }),
    )
    .min(4),
});

const QUESTIONS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["questions"],
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "options", "correctIndex", "topic", "explanation"],
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          correctIndex: { type: "integer" },
          topic: { type: "string" },
          explanation: { type: "string" },
        },
      },
    },
  },
};

export const Route = createFileRoute("/api/public/assessments")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listAssessments",
        output: z.object({
          skills: z.array(z.object({ name: z.string(), level: z.number() })),
          results: z.array(
            z.object({
              id: z.string(),
              skill: z.string(),
              difficulty: z.string(),
              score: z.number(),
              total: z.number(),
              weakTopics: z.array(z.string()),
              completedAt: z.string(),
            }),
          ),
        }),
        handler: async ({ supabase }) => {
          const [skills, results] = await Promise.all([
            supabase.from("skills").select("name, level").order("name").limit(100),
            supabase
              .from("assessments")
              .select("id, skill, difficulty, score, total, weak_topics, completed_at")
              .not("completed_at", "is", null)
              .order("completed_at", { ascending: false })
              .limit(50),
          ]);
          if (skills.error) throw skills.error;
          if (results.error) throw results.error;
          return {
            skills: skills.data,
            results: results.data.map((r) => ({
              id: r.id,
              skill: r.skill,
              difficulty: r.difficulty,
              score: r.score ?? 0,
              total: r.total,
              weakTopics: r.weak_topics,
              completedAt: r.completed_at ?? "",
            })),
          };
        },
      }),
      apiPost({
        name: "startAssessment",
        input: z.object({
          skill: z.string().trim().min(1).max(60),
          difficulty: z.enum(["easy", "medium", "hard"]),
        }),
        output: z.object({
          id: z.string(),
          secondsPerQuestion: z.number(),
          questions: z.array(z.object({ question: z.string(), options: z.array(z.string()), topic: z.string() })),
        }),
        handler: async ({ input, supabase }) => {
          const raw = await novaJson(
            "You write fair multiple-choice skill tests for a university student preparing for software engineering placements. Every question has exactly 4 options and exactly one correct answer; correctIndex is its 0-based position. Vary the position of the correct answer. topic is a short sub-topic name (2-4 words) shared by related questions. explanation is one or two sentences on why the answer is right. Plain text only, no Markdown.",
            `Write 8 ${input.difficulty} multiple-choice questions that test the skill: ${input.skill}. Cover 3 or 4 different sub-topics.`,
            "skill_test",
            QUESTIONS_SCHEMA,
          );
          const parsed = Generated.safeParse(raw);
          if (!parsed.success) throw apiError(502, "NOVA could not write this test. Try again.");
          const questions = parsed.data.questions.slice(0, 8);
          const { data, error } = await supabase
            .from("assessments")
            .insert({ skill: input.skill, difficulty: input.difficulty, questions, total: questions.length })
            .select("id")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            secondsPerQuestion: 60,
            questions: questions.map((q) => ({ question: q.question, options: q.options, topic: q.topic })),
          };
        },
      }),
    ),
  },
});
