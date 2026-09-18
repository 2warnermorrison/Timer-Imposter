export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export type ImpostorTimeMode = 'random' | 'manual';

export type RoundCount = 1 | 3 | 5 | 10;

export interface GameConfig {
  playerCount: number;
  impostorCount: number;
  normalHoldTime: number;
  impostorTimeMode: ImpostorTimeMode;
  manualImpostorHoldTime: number;
  difficulty: Difficulty;
  rounds: RoundCount;
  soundsEnabled: boolean;
  vibrationsEnabled: boolean;
}

export interface Player {
  id: string;
  name: string;
  isImpostor: boolean;
  /** Seconds this player was secretly told to hold. */
  assignedHoldTime: number;
  /** Actual hold duration per round, in seconds. */
  holdTimes: number[];
}

export type GamePhase =
  | 'setup'
  | 'roleReveal'
  | 'playing'
  | 'results'
  | 'voting'
  | 'reveal';

export interface Vote {
  voterId: string;
  targetId: string;
}

export type GameOutcome = 'crewWins' | 'impostorWins';

export interface GameResult {
  outcome: GameOutcome;
  /** Player ids receiving the most votes. */
  topVotedIds: string[];
  voteCounts: Record<string, number>;
  impostorIds: string[];
}

export interface Statistics {
  gamesPlayed: number;
  wins: number;
  losses: number;
  timesChosenAsImpostor: number;
  correctVotes: number;
  incorrectVotes: number;
  /** 0..1 running average of how close holds were to assigned times. */
  averageHoldAccuracy: number;
  /** Number of holds folded into averageHoldAccuracy. */
  holdSamples: number;
  longestWinStreak: number;
  currentWinStreak: number;
  gamesByDifficulty: Record<Difficulty, number>;
}

export const DEFAULT_STATISTICS: Statistics = {
  gamesPlayed: 0,
  wins: 0,
  losses: 0,
  timesChosenAsImpostor: 0,
  correctVotes: 0,
  incorrectVotes: 0,
  averageHoldAccuracy: 0,
  holdSamples: 0,
  longestWinStreak: 0,
  currentWinStreak: 0,
  gamesByDifficulty: { easy: 0, medium: 0, hard: 0, extreme: 0 },
};

export const DEFAULT_CONFIG: GameConfig = {
  playerCount: 4,
  impostorCount: 1,
  normalHoldTime: 2.0,
  impostorTimeMode: 'random',
  manualImpostorHoldTime: 1.5,
  difficulty: 'medium',
  rounds: 1,
  soundsEnabled: true,
  vibrationsEnabled: true,
};

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const MIN_IMPOSTORS = 1;
export const MAX_IMPOSTORS = 3;
export const MIN_HOLD_TIME = 1.0;
export const MAX_HOLD_TIME = 10.0;
export const ROUND_OPTIONS: RoundCount[] = [1, 3, 5, 10];
