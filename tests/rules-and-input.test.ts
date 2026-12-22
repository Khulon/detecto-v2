import { describe, expect, it } from "vitest";
import puzzles from "../data/puzzles.json";
import {
  allKeypointsFound,
  cluesFor,
  mergeAnswered,
  nextClueCard,
  revealableCard,
  shouldOfferMoreQuestions,
} from "@/lib/game/rules";
import { orderPoints, parseHintText, puzzleInputSchema, sheetRowToInput } from "@/lib/puzzle-input";

describe("rules", () => {
  it("slices clue thresholds to the card count", () => {
    expect(cluesFor(2)).toEqual([5, 15]);
    expect(cluesFor(7)).toEqual([5, 15, 30, 50, 75]);
  });
  it("picks the next clue card", () => {
    expect(nextClueCard([true, false, false], [false, true, false], 3)).toBe(2);
    expect(nextClueCard([true, true], [false, false], 2)).toBeNull();
  });
  it("only reveals while two or more cards are open", () => {
    expect(revealableCard([false, false, true], 3)).toBe(0);
    expect(revealableCard([true, false], 2)).toBeNull();
  });
  it("wins when every keypoint is found", () => {
    expect(allKeypointsFound([false, true], [false, true])).toBe(true);
    expect(allKeypointsFound([true, false], [false, true])).toBe(false);
  });
  it("merges answered cards", () => expect(mergeAnswered([true, false], [false, true], 2)).toEqual([true, true]));
  it("offers more questions every 10", () => {
    expect([9, 10, 11, 20].map(shouldOfferMoreQuestions)).toEqual([false, true, false, true]);
  });
});

describe("puzzle input", () => {
  it("parses the sheet's hint text", () => {
    const text = "Hint 1: lobby\nKey Point 1: guard\n\nHint 2: dream\nPoint 2: asleep";
    expect(parseHintText(text)).toEqual([
      { hint: "lobby", point: "guard", isKeypoint: true },
      { hint: "dream", point: "asleep", isKeypoint: false },
    ]);
  });
  it("orders normal points before keypoints", () => {
    const p = (point: string, isKeypoint: boolean) => ({ point, hint: "h", isKeypoint });
    expect(orderPoints([p("k", true), p("n", false)]).map((x) => x.point)).toEqual(["n", "k"]);
  });
  it("prefers the Formatted JSON column", () => {
    const input = sheetRowToInput({
      date: "2026-01-01",
      name: "X",
      mystery: "old",
      solution: "old",
      hintText: "",
      difficulty: 1,
      formatted: JSON.stringify({ mystery: "m", solution: "s", difficulty: 2, points: [{ point: "p", hint: "h", is_keypoint: true }] }),
    });
    expect(input).toMatchObject({ scenario: "m", solution: "s", difficulty: 2 });
  });
  it("rejects a puzzle with no keypoint", () => {
    const bad = { publishDate: "2026-01-01", scenario: "a", solution: "b", difficulty: 1, points: [{ point: "p", hint: "h", isKeypoint: false }] };
    expect(puzzleInputSchema.safeParse(bad).success).toBe(false);
  });
  it("seed data is valid", () => {
    expect(puzzleInputSchema.array().parse(puzzles)).toHaveLength(63);
  });
});
