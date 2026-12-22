import { describe, expect, it } from "vitest";
import prompts from "./fixtures-prompts.json";
import pyrepr from "./fixtures-pyrepr.json";
import { answerPrompt, pointsPrompt } from "@/lib/server/prompts";
import {
  combine,
  formatPoints,
  judgeQuestion,
  JudgeError,
  normalizeQuestion,
  parseJsonResponse,
  pyRepr,
  validateAnswer,
  validatePoints,
} from "@/lib/server/judge";

describe("prompts", () => {
  it("match the original backend character for character", () => {
    expect(answerPrompt("M", "S")).toBe(prompts.answer);
    expect(pointsPrompt("M", "S", "{1: 'a', 2: 'b'}")).toBe(prompts.points);
  });
});

describe("pyRepr / formatPoints", () => {
  it.each(pyrepr as [string, string][])("repr(%j)", (input, expected) => {
    expect(pyRepr(input)).toBe(expected);
  });
  it("formats points like a Python dict", () => {
    expect(formatPoints(["He is a guard.", "It's late"])).toBe(`{1: 'He is a guard.', 2: "It's late"}`);
  });
});

describe("normalizeQuestion", () => {
  it.each([
    ["Was he asleep", "Was he asleep?"],
    ["Was he asleep...  ", "Was he asleep?"],
    ["Was he asleep?", "Was he asleep?"],
    ["He was asleep.", "He was asleep?"],
  ])("%j -> %j", (a, b) => expect(normalizeQuestion(a)).toBe(b));
});

describe("parsing and validation", () => {
  it("extracts JSON wrapped in prose or fences", () => {
    expect(parseJsonResponse('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(() => parseJsonResponse("nope")).toThrow(JudgeError);
  });
  it("validates answers", () => {
    expect(validateAnswer(" YES\n")).toBe("yes");
    expect(() => validateAnswer("maybe")).toThrow(JudgeError);
  });
  it("validates points", () => {
    expect(validatePoints({ points: { "1": true, "2": false }, closeness: 8 }, 2)).toEqual({
      points: [true, false],
      closeness: 8,
    });
    expect(() => validatePoints({ points: { "1": true }, closeness: 8 }, 2)).toThrow(/number of points/);
    expect(() => validatePoints({ points: { "1": true, "3": true }, closeness: 8 }, 2)).toThrow(/Missing/);
    expect(() => validatePoints({ points: { "1": true }, closeness: 11 }, 1)).toThrow(/range/);
    expect(() => validatePoints({ points: { "1": true }, closeness: 7.5 }, 1)).toThrow(/int/);
  });
  it("overrides invalid and irrelevant answers", () => {
    const judged = { points: [true, true], closeness: 9 };
    expect(combine("invalid", judged, 2)).toEqual({ answer: "invalid", points: [false, false], closeness: 1 });
    expect(combine("irrelevant", judged, 2)).toEqual({ answer: "irrelevant", points: [false, false], closeness: 3 });
    expect(combine("yes", judged, 2)).toEqual({ answer: "yes", ...judged });
  });
});

describe("judgeQuestion", () => {
  it("runs both prompts with the normalised question", async () => {
    const calls: [string, string][] = [];
    const result = await judgeQuestion(
      { scenario: "M", solution: "S", points: ["a", "b"] },
      "Is it a",
      async (system, user) => {
        calls.push([system, user]);
        return system.startsWith("You are host of a yes-no")
          ? '{"points": {"1": true, "2": false}, "closeness": 10}'
          : "yes";
      },
    );
    expect(result).toEqual({ answer: "yes", points: [true, false], closeness: 10 });
    expect(calls.map((c) => c[1])).toEqual(["Is it a?", "Is it a?"]);
    expect(calls[1][0]).toContain("KEY POINTS: {1: 'a', 2: 'b'}");
  });
});
