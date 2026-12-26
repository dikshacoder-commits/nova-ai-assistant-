export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  topic: string;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  /** 0-100, the share of questions answered correctly. */
  percent: number;
  /** Topics where fewer than 60% of the questions were answered correctly. */
  weakTopics: string[];
  topics: { topic: string; correct: number; total: number }[];
}

/** An unanswered question (null or a missing entry) counts as wrong. */
export function scoreQuiz(questions: QuizQuestion[], answers: (number | null)[]): QuizResult {
  const byTopic = new Map<string, { correct: number; total: number }>();
  let score = 0;
  questions.forEach((q, i) => {
    const stat = byTopic.get(q.topic) ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (answers[i] === q.correctIndex) {
      stat.correct += 1;
      score += 1;
    }
    byTopic.set(q.topic, stat);
  });
  const topics = [...byTopic.entries()].map(([topic, s]) => ({ topic, ...s }));
  const total = questions.length;
  return {
    score,
    total,
    percent: total === 0 ? 0 : Math.round((score / total) * 100),
    weakTopics: topics.filter((t) => t.correct / t.total < 0.6).map((t) => t.topic),
    topics,
  };
}

export function levelName(percent: number): "Beginner" | "Intermediate" | "Advanced" {
  if (percent >= 80) return "Advanced";
  if (percent >= 50) return "Intermediate";
  return "Beginner";
}
