import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";
import { novaJson } from "@/lib/nova-ai.server";
import { buildNovaContext } from "@/lib/nova-context.server";

const Step = z.object({
  title: z.string(),
  why: z.string(),
  practice: z.string(),
  project: z.string(),
  done: z.boolean(),
});
const Roadmap = z.object({ id: z.string(), title: z.string(), steps: z.array(Step), createdAt: z.string() });
const Generated = z.object({ title: z.string(), steps: z.array(Step.omit({ done: true })).min(1) });

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "steps"],
  properties: {
    title: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "why", "practice", "project"],
        properties: {
          title: { type: "string" },
          why: { type: "string" },
          practice: { type: "string" },
          project: { type: "string" },
        },
      },
    },
  },
};

const toRoadmap = (row: { id: string; title: string; steps: unknown; created_at: string }) => ({
  id: row.id,
  title: row.title,
  steps: z.array(Step).catch([]).parse(row.steps),
  createdAt: row.created_at,
});

export const Route = createFileRoute("/api/public/roadmap")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getRoadmap",
        output: z.object({ roadmap: Roadmap.nullable() }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("learning_roadmaps")
            .select("id, title, steps, created_at")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          return { roadmap: data ? toRoadmap(data) : null };
        },
      }),
      apiPost({
        name: "generateRoadmap",
        output: Roadmap,
        handler: async ({ supabase }) => {
          const context = await buildNovaContext(supabase);
          const raw = await novaJson(
            "You are NOVA, a learning mentor. Build a personal learning roadmap from the student's saved data: their career goal, test results, weak topics and subjects. Start from their current level and order steps from the most urgent weakness to advanced goals. Write 8 to 10 steps. For each step: title (the topic to learn), why (one sentence tied to their data), practice (one concrete coding exercise or set of practice questions), project (one mini project idea). Plain text, no Markdown. Never invent test scores.",
            context,
            "learning_roadmap",
            SCHEMA,
          );
          const parsed = Generated.safeParse(raw);
          if (!parsed.success) throw apiError(502, "NOVA could not build the roadmap. Try again.");
          const steps = parsed.data.steps.map((s) => ({ ...s, done: false }));
          const { data, error } = await supabase
            .from("learning_roadmaps")
            .insert({ title: parsed.data.title, steps })
            .select("id, title, steps, created_at")
            .single();
          if (error) throw error;
          return toRoadmap(data);
        },
      }),
      apiPatch({
        name: "setRoadmapStep",
        input: z.object({ id: z.uuid(), index: z.number().int().min(0).max(50), done: z.boolean() }),
        output: Roadmap,
        handler: async ({ input, supabase }) => {
          const { data: row, error } = await supabase
            .from("learning_roadmaps")
            .select("id, title, steps, created_at")
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!row) throw apiError(404, "Roadmap not found");
          const steps = z.array(Step).catch([]).parse(row.steps);
          const steps2 = steps.map((s, i) => (i === input.index ? { ...s, done: input.done } : s));
          const saved = await supabase
            .from("learning_roadmaps")
            .update({ steps: steps2 })
            .eq("id", input.id)
            .select("id, title, steps, created_at")
            .single();
          if (saved.error) throw saved.error;
          return toRoadmap(saved.data);
        },
      }),
    ),
  },
});
