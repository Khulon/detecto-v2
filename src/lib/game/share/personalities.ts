/**
 * Detective personalities, copied unchanged from the original game.
 */
import type { PlayerStats } from "./stats";

export type GaveUpStats = {
  scores: number[];
  avgScore: number;
  highScoreCount: number;
  lowScoreCount: number;
  lastScore: number;
  attemptCount: number;
  reveals: number;
};

export type Personality<S> = {
  name: string;
  emoji: string;
  description: string;
  criteria: { check: (stats: S) => boolean; weight: number }[];
};

export const wonPersonalities: Personality<PlayerStats>[] = [
  {
    name: 'Mega Mind',
    emoji: '🧠',
    description: 'Quick solver with consistent excellence',
    criteria: [
      { check: (stats) => stats.attemptCount <= 6, weight: 25 },
      { check: (stats) => stats.avgScore >= 7, weight: 25 },
      { check: (stats) => stats.reveals === 0, weight: 20 },
      { check: (stats) => stats.stdDev <= 2.5, weight: 15 }, // Consistent excellence
      { check: (stats) => stats.lowScoreCount <= 1, weight: 15 } // Few mistakes
    ]
  },
  {
    name: 'The Flash',
    emoji: '⚡',
    description: 'Lightning fast detective work',
    criteria: [
      { check: (stats) => stats.timePerAttempt < 10, weight: 40 },
      { check: (stats) => stats.timePerAttempt < 7, weight: 20 }, // Extra bonus for super fast
      { check: (stats) => stats.attemptCount <= 8, weight: 20 },
      { check: (stats) => stats.avgScore >= 5, weight: 20 } // Still need decent performance
    ]
  },
  {
    name: 'Clutch Master',
    emoji: '🎯',
    description: 'Thrives under pressure, finishes strong',
    criteria: [
      { check: (stats) => stats.lastThreeImproving, weight: 40 }, // Last 3 guesses show improvement
      { check: (stats) => stats.lastScore >= 8, weight: 30 },
      { check: (stats) => stats.secondHalfAvg > stats.firstHalfAvg + 1, weight: 20 },
      { check: (stats) => stats.lastScore === 10, weight: 10 } // Bonus for perfect finish
    ]
  },
  {
    name: 'Cold Start Hot Finish',
    emoji: '🔥',
    description: 'Struggled early but dominated late',
    criteria: [
      { check: (stats) => stats.earlyLowScoreCount >= 2, weight: 30 }, // Many low scores at start
      { check: (stats) => stats.latehighScoreCount >= 2, weight: 30 }, // Many high scores at end
      { check: (stats) => stats.secondHalfAvg >= 8, weight: 20 },
      { check: (stats) => stats.firstHalfAvg < 4, weight: 20 }
    ]
  },
  {
    name: 'Sharp Thinker',
    emoji: '🔪',
    description: 'Precise and consistent deductions',
    criteria: [
      { check: (stats) => stats.avgScore >= 7, weight: 35 },
      { check: (stats) => stats.stdDev <= 2, weight: 30 }, // Consistently good
      { check: (stats) => stats.attemptCount <= 7, weight: 20 },
      { check: (stats) => stats.reveals === 0, weight: 15 }
    ]
  },
  {
    name: 'Overthinker',
    emoji: '🤔',
    description: 'Found answer early, kept questioning',
    criteria: [
      { check: (stats) => stats.guessesAfterFirstHigh >= 4, weight: 40 }, // Many guesses after first >8
      { check: (stats) => stats.guessesAfterFirstHigh >= 6, weight: 20 },
      { check: (stats) => stats.highScoreCount >= 3, weight: 20 },
      { check: (stats) => stats.firstHighScoreIndex <= stats.attemptCount * 0.4, weight: 20 } // Got close early
    ]
  },
  {
    name: 'Red Herring Magnet',
    emoji: '🟥',
    description: 'Distracted by false leads',
    criteria: [
      { check: (stats) => stats.lowScoreCount >= stats.attemptCount * 0.5, weight: 40 },
      { check: (stats) => stats.lowScoreCount >= stats.attemptCount * 0.6, weight: 20 },
      { check: (stats) => stats.avgScore < 5, weight: 25 },
      { check: (stats) => stats.attemptCount >= 6, weight: 15 }
    ]
  },
  {
    name: 'Chaotic Detective',
    emoji: '🌪️',
    description: 'Unpredictable approach, wide score range',
    criteria: [
      { check: (stats) => stats.stdDev >= 3, weight: 40 }, // High standard deviation
      { check: (stats) => stats.stdDev >= 3.5, weight: 20 },
      { check: (stats) => stats.highScoreCount >= 2 && stats.lowScoreCount >= 2, weight: 20 },
      { check: (stats) => stats.attemptCount >= 5, weight: 20 }
    ]
  },
  {
    name: 'Calm Detective',
    emoji: '🧘',
    description: 'Steady, methodical, and balanced',
    criteria: [
      { check: (stats) => stats.stdDev <= 2, weight: 40 }, // Low standard deviation
      { check: (stats) => stats.stdDev <= 1.5, weight: 20 },
      { check: (stats) => stats.avgScore >= 5 && stats.avgScore <= 7.5, weight: 20 },
      { check: (stats) => stats.attemptCount >= 5, weight: 20 }
    ]
  },
  {
    name: 'Deer in Headlights',
    emoji: '🦌',
    description: 'Confused by many twists and turns',
    criteria: [
      { check: (stats) => stats.peaksAndValleys >= 3, weight: 35 }, // Many peaks and valleys
      { check: (stats) => stats.avgScore < 5, weight: 30 },
      { check: (stats) => stats.attemptCount >= 8, weight: 20 },
      { check: (stats) => stats.peaksAndValleys >= 4, weight: 15 }
    ]
  },
  {
    name: 'Warm Blooded',
    emoji: '🌡️',
    description: 'Solid performance, getting warmer',
    criteria: [
      { check: (stats) => stats.midScoreCount >= stats.attemptCount * 0.5, weight: 45 }, // Many 4-7 scores
      { check: (stats) => stats.midScoreCount >= stats.attemptCount * 0.6, weight: 20 },
      { check: (stats) => stats.avgScore >= 5 && stats.avgScore <= 7, weight: 20 },
      { check: (stats) => stats.attemptCount >= 5, weight: 15 }
    ]
  },
  {
    name: 'Da Vinci',
    emoji: '🎨',
    description: 'Methodical artist, many careful attempts',
    criteria: [
      { check: (stats) => stats.attemptCount >= 10, weight: 35 },
      { check: (stats) => stats.stdDev <= 2, weight: 30 }, // Methodical consistency
      { check: (stats) => stats.avgScore >= 5, weight: 20 },
      { check: (stats) => stats.attemptCount >= 12, weight: 15 }
    ]
  }
];

export const gaveUpPersonalities: Personality<GaveUpStats>[] = [
  {
    name: 'Too Close for Comfort',
    emoji: '😰',
    description: 'So close but gave up anyway',
    criteria: [
      { check: (stats) => stats.highScoreCount >= 2, weight: 35 },
      { check: (stats) => stats.lastScore >= 7, weight: 40 },
      { check: (stats) => stats.lastScore >= 8, weight: 15 }, // So close!
      { check: (stats) => stats.highScoreCount >= 3, weight: 10 }
    ]
  },
  {
    name: 'Burned Out',
    emoji: '🔋',
    description: 'Tried hard but ran out of steam',
    criteria: [
      { check: (stats) => stats.attemptCount >= 10, weight: 40 },
      { check: (stats) => stats.attemptCount >= 12, weight: 25 },
      { check: (stats) => stats.avgScore >= 4, weight: 20 }, // Tried hard but exhausted
      { check: (stats) => stats.lowScoreCount >= 4, weight: 15 }
    ]
  },
  {
    name: 'Analysis Paralysis',
    emoji: '🤯',
    description: 'Too much information, no decision',
    criteria: [
      { check: (stats) => stats.reveals >= 2, weight: 45 },
      { check: (stats) => stats.reveals >= 3, weight: 20 },
      { check: (stats) => stats.attemptCount >= 6, weight: 20 },
      { check: (stats) => stats.highScoreCount >= 2, weight: 15 } // Had info but couldn't decide
    ]
  },
  {
    name: 'Quick Quitter',
    emoji: '🏃',
    description: 'Gave up after minimal effort',
    criteria: [
      { check: (stats) => stats.attemptCount <= 3, weight: 50 },
      { check: (stats) => stats.attemptCount <= 2, weight: 25 },
      { check: (stats) => stats.reveals === 0, weight: 25 } // Didn't even try reveals
    ]
  },
  {
    name: 'Lost in the Fog',
    emoji: '🌫️',
    description: 'Completely lost, no clear direction',
    criteria: [
      { check: (stats) => stats.lowScoreCount >= stats.attemptCount * 0.6, weight: 40 },
      { check: (stats) => stats.avgScore < 4, weight: 30 },
      { check: (stats) => stats.lowScoreCount >= stats.attemptCount * 0.7, weight: 15 },
      { check: (stats) => stats.attemptCount >= 5, weight: 15 }
    ]
  },
  {
    name: 'The Struggler',
    emoji: '💪',
    description: "Tried hard but couldn't crack it",
    criteria: [
      { check: (stats) => stats.avgScore >= 5 && stats.avgScore <= 7, weight: 35 },
      { check: (stats) => stats.attemptCount >= 6, weight: 25 },
      { check: (stats) => stats.highScoreCount >= 1, weight: 20 }, // Had moments of clarity
      { check: (stats) => stats.reveals <= 1, weight: 20 }
    ]
  },
  {
    name: 'Defeated Detective',
    emoji: '😔',
    description: 'Better luck on the next case',
    criteria: [
      { check: () => true, weight: 10 } // Always matches as fallback
    ]
  }
];