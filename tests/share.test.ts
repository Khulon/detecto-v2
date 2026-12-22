import { describe, expect, it } from "vitest";
import cases from "./fixtures-share.json";
import { buildShareText, calculateAllGrades, calculateDetectivePersonality, summarise } from "@/lib/game/share";

describe("grades and personalities match the original game", () => {
  it.each(cases.map((c, i) => [i, c] as const))("case %i", (_i, c) => {
    expect(calculateAllGrades(c.questions, c.difficulty, c.reveals, c.isWon)).toEqual(c.grades);
    expect(calculateDetectivePersonality(c.questions, c.elapsed, c.reveals, c.isWon)).toEqual(c.personality);
  });
});

describe("share text", () => {
  it("matches the original layout", () => {
    const questions = [{ score: 2 }, { score: 5 }, { score: 9 }];
    const summary = summarise(questions, "won", 125, 1, 3);
    const text = buildShareText({ puzzleNo: 7, scenario: "A man...", questionCount: 3, elapsedTime: 125, reveals: 1, summary });
    expect(text.split("\n")[0]).toBe("Detecto Case #007 — Solved 🕵️‍♂️");
    expect(text).toContain('"A man..."');
    expect(text).toContain("🟥 1 🟨 1 🟩 1\n");
    expect(text).toContain("Attempts: 3 | Time: 02:05 | Reveals: 1");
    expect(text.endsWith("Try this case → detecto.net")).toBe(true);
  });
});
