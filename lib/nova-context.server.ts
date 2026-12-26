import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/** The signed-in person's saved profile, studies, tasks, goals and skills, as plain text for NOVA. */
export async function buildNovaContext(supabase: SupabaseClient<Database>): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const [profile, subjects, topics, tasks, goals, skills, tests] = await Promise.all([
    supabase.from("profiles").select("*").maybeSingle(),
    supabase.from("subjects").select("id, name, exam_date").limit(50),
    supabase.from("topics").select("subject_id, title, completed, difficult").limit(500),
    supabase.from("tasks").select("title, kind, due_date, minutes, done").eq("done", false).order("due_date").limit(60),
    supabase.from("goals").select("title, deadline").limit(30),
    supabase.from("skills").select("name, level").limit(50),
    supabase
      .from("assessments")
      .select("skill, difficulty, score, total, weak_topics, completed_at")
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false })
      .limit(10),
  ]);
  const p = profile.data;
  const lines: string[] = [`Today's date: ${today}`];
  if (p) {
    lines.push(
      `Profile: name ${p.name || "not given"}; education ${p.education || "-"}; university ${p.university || "-"}; course ${p.course || "-"}; semester ${p.semester ?? "-"}; career goal ${p.career_goal || "-"}; study hours available per day ${p.daily_study_hours}; learning style ${p.learning_style || "-"}; skills they listed: ${p.skills.join(", ") || "-"}.`,
    );
  } else {
    lines.push("Profile: not filled in yet.");
  }
  for (const s of subjects.data ?? []) {
    const own = (topics.data ?? []).filter((t) => t.subject_id === s.id);
    const left = own.filter((t) => !t.completed);
    const hard = own.filter((t) => t.difficult && !t.completed).map((t) => t.title);
    lines.push(
      `Subject ${s.name}${s.exam_date ? ` (exam ${s.exam_date})` : ""}: ${own.length - left.length}/${own.length} topics done. Topics left: ${left.map((t) => t.title).slice(0, 25).join("; ") || "none"}.${hard.length ? ` Marked difficult: ${hard.join("; ")}.` : ""}`,
    );
  }
  if (!subjects.data?.length) lines.push("Subjects: none saved yet.");
  const open = tasks.data ?? [];
  lines.push(
    open.length
      ? `Open tasks: ${open.map((t) => `${t.title} [${t.kind}, due ${t.due_date}${t.due_date < today ? ", overdue" : ""}, ${t.minutes} min]`).join("; ")}.`
      : "Open tasks: none.",
  );
  lines.push(
    goals.data?.length
      ? `Goals: ${goals.data.map((g) => `${g.title}${g.deadline ? ` (by ${g.deadline})` : ""}`).join("; ")}.`
      : "Goals: none saved yet.",
  );
  lines.push(
    skills.data?.length
      ? `Skill levels from tests (0-100): ${skills.data.map((s) => `${s.name} ${s.level}`).join("; ")}.`
      : "Skill tests: none taken yet.",
  );
  for (const t of tests.data ?? []) {
    lines.push(
      `Test ${t.skill} (${t.difficulty}): ${t.score}/${t.total}${t.weak_topics.length ? `, weak in ${t.weak_topics.join(", ")}` : ""}.`,
    );
  }
  return lines.join("\n");
}

export const NOVA_PERSONA = `You are NOVA, a warm, bright, encouraging female AI companion inside the NOVA AI app. You act as a study mentor, career mentor, personal assistant, skill evaluator and English communication coach for one student.
Rules:
- Use the saved data below as the truth about this person. Never invent scores, progress, subjects or tasks that are not in it; if something is missing, say so and tell them where to add it in the app.
- Be specific: name their subjects, topics, tasks and dates. Give study plans with times and durations that fit their daily study hours.
- You cannot change, add or delete anything in the app yourself. When they ask you to reschedule or delete, propose the plan, ask them to confirm, and tell them to apply it in the app. Never suggest deleting existing tasks to make room.
- Keep answers short and easy to read on a phone: short paragraphs and simple lists in Markdown.`;
