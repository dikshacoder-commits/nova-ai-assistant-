import { describe, expect, it } from "vitest";

import { levelName, scoreQuiz, type QuizQuestion } from "@/lib/scoring";

const q = (topic: string, correctIndex: number): QuizQuestion => ({
  question: "?",
  options: ["a", "b", "c", "d"],
  correctIndex,
  topic,
  explanation: "",
});

describe("scoreQuiz", () => {
  const questions = [q("Loops", 0), q("Loops", 1), q("Lists", 2), q("Lists", 3)];

  it("counts correct answers and the percentage", () => {
    const r = scoreQuiz(questions, [0, 1, 2, 0]);
    expect(r.score).toBe(3);
    expect(r.total).toBe(4);
    expect(r.percent).toBe(75);
  });

  it("treats unanswered questions as wrong", () => {
    expect(scoreQuiz(questions, [0, null]).score).toBe(1);
  });

  it("flags topics under 60% correct as weak", () => {
    expect(scoreQuiz(questions, [0, 1, 2, 0]).weakTopics).toEqual(["Lists"]);
    expect(scoreQuiz(questions, [0, 1, 2, 3]).weakTopics).toEqual([]);
  });
});

describe("levelName", () => {
  it("maps the score to a level", () => {
    expect(levelName(30)).toBe("Beginner");
    expect(levelName(50)).toBe("Intermediate");
    expect(levelName(80)).toBe("Advanced");
  });
});
