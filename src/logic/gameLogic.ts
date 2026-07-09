import {
  Difficulty,
  GameConfig,
  GameResult,
  Player,
  Vote,
} from '../types/game';

/**
 * How far (in seconds) the impostor's secret time deviates from the normal
 * hold time at each difficulty. Harder = closer to normal = harder to spot.
 */
const DIFFICULTY_OFFSETS: Record<Difficulty, { min: number; max: number }> = {
  easy: { min: 0.6, max: 0.9 },
  medium: { min: 0.35, max: 0.6 },
  hard: { min: 0.2, max: 0.35 },
  extreme: { min: 0.08, max: 0.2 },
};

const MIN_IMPOSTOR_TIME = 0.5;

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

/**
 * Picks the impostor's secret hold time. Random mode offsets the normal time
 * by a difficulty-scaled amount in a random direction; manual mode uses the
 * host's exact choice.
 */
export function computeImpostorHoldTime(
  config: GameConfig,
  random: () => number = Math.random
): number {
  if (config.impostorTimeMode === 'manual') {
    return config.manualImpostorHoldTime;
  }
  const { min, max } = DIFFICULTY_OFFSETS[config.difficulty];
  const offset = min + random() * (max - min);
  const sign = random() < 0.5 ? -1 : 1;
  let time = config.normalHoldTime + sign * offset;
  if (time < MIN_IMPOSTOR_TIME) {
    time = config.normalHoldTime + offset;
  }
  return roundTo(time, 0.05);
}

/** Fisher–Yates shuffle (non-mutating). */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Builds the player list for a new game: assigns impostor roles at random and
 * gives every player their secret hold time.
 */
export function createPlayers(
  names: string[],
  config: GameConfig,
  random: () => number = Math.random
): Player[] {
  const impostorCount = Math.min(config.impostorCount, Math.max(1, names.length - 1));
  const indices = shuffle(names.map((_, i) => i), random);
  const impostorIndices = new Set(indices.slice(0, impostorCount));
  const impostorHoldTime = computeImpostorHoldTime(config, random);

  return names.map((name, i) => ({
    id: `player-${i}`,
    name: name.trim(),
    isImpostor: impostorIndices.has(i),
    assignedHoldTime: impostorIndices.has(i) ? impostorHoldTime : config.normalHoldTime,
    holdTimes: [],
  }));
}

/** Average of a player's recorded holds, or null if they never went. */
export function averageHoldTime(player: Player): number | null {
  if (player.holdTimes.length === 0) return null;
  const sum = player.holdTimes.reduce((s, t) => s + t, 0);
  return sum / player.holdTimes.length;
}

/**
 * Accuracy of one hold as a 0..1 score: 1 is a perfect match with the
 * assigned time, dropping linearly to 0 at 100% relative error.
 */
export function holdAccuracy(assigned: number, actual: number): number {
  if (assigned <= 0) return 0;
  const relativeError = Math.abs(actual - assigned) / assigned;
  return Math.max(0, 1 - relativeError);
}

/**
 * Total countdown for one round of turns: every player gets their hold time
 * plus a grace window to step up and press.
 */
export function computeRoundSeconds(playerCount: number, normalHoldTime: number): number {
  const perPlayer = Math.ceil(normalHoldTime) + 7;
  return Math.max(20, playerCount * perPlayer);
}

/** Tallies votes into counts per target id. */
export function tallyVotes(votes: Vote[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const vote of votes) {
    counts[vote.targetId] = (counts[vote.targetId] ?? 0) + 1;
  }
  return counts;
}

/**
 * Resolves the game. The crew wins only when a single player holds the most
 * votes and that player is an impostor — a tie means the impostor slipped away.
 */
export function resolveGame(players: Player[], votes: Vote[]): GameResult {
  const voteCounts = tallyVotes(votes);
  const impostorIds = players.filter((p) => p.isImpostor).map((p) => p.id);

  let topVotedIds: string[] = [];
  let max = 0;
  for (const [targetId, count] of Object.entries(voteCounts)) {
    if (count > max) {
      max = count;
      topVotedIds = [targetId];
    } else if (count === max) {
      topVotedIds.push(targetId);
    }
  }

  const caught =
    topVotedIds.length === 1 && impostorIds.includes(topVotedIds[0]);

  return {
    outcome: caught ? 'crewWins' : 'impostorWins',
    topVotedIds,
    voteCounts,
    impostorIds,
  };
}

/** Formats seconds as a hold-time readout, e.g. 2.03. */
export function formatHoldTime(seconds: number): string {
  return seconds.toFixed(2);
}
