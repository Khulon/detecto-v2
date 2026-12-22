/** Labels the AI host can give. "unknown" is never stored; it means the request failed. */
export type Answer = "yes" | "no" | "uncertain" | "irrelevant" | "invalid";
export const ANSWERS: readonly Answer[] = ["yes", "no", "uncertain", "irrelevant", "invalid"];

export type PuzzleSummary = {
  /** 1-based position by date; deleted puzzles still count. */
  number: number;
  date: string;
  deleted: boolean;
};

/** What the browser gets before playing. No solution, point text or hints. */
export type PublicPuzzle = {
  number: number;
  date: string;
  scenario: string;
  difficulty: number;
  /** One entry per card, normal points first, then keypoints. */
  cards: { isKeypoint: boolean }[];
};

export type ChatResult = {
  answer: Answer;
  /** Which cards this question matched, in card order. */
  points: boolean[];
  closeness: number;
  /** Text of the cards matched by this question, keyed by card index. */
  revealed: Record<number, string>;
};

export type Solution = {
  solution: string;
  points: string[];
  hints: string[];
};

export type GameStatus = "playing" | "won" | "gave_up";

export type AskedQuestion = {
  text: string;
  reply: Answer;
  score: number;
  points: boolean[];
};
