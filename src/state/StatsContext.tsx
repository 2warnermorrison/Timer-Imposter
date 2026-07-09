import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { averageHoldTime, holdAccuracy } from '../logic/gameLogic';
import { STORAGE_KEYS, loadJson, saveJson } from '../services/storage';
import {
  DEFAULT_STATISTICS,
  Difficulty,
  GameResult,
  Player,
  Statistics,
  Vote,
} from '../types/game';

interface StatsContextValue {
  stats: Statistics;
  recordGame: (
    players: Player[],
    votes: Vote[],
    result: GameResult,
    difficulty: Difficulty
  ) => void;
  resetStats: () => void;
}

const StatsContext = createContext<StatsContextValue | null>(null);

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<Statistics>(DEFAULT_STATISTICS);

  useEffect(() => {
    let mounted = true;
    loadJson(STORAGE_KEYS.statistics, DEFAULT_STATISTICS).then((stored) => {
      if (mounted) setStats(stored);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const recordGame = useCallback(
    (players: Player[], votes: Vote[], result: GameResult, difficulty: Difficulty) => {
      setStats((prev) => {
        const impostorIds = new Set(result.impostorIds);
        const crewWon = result.outcome === 'crewWins';

        let correct = 0;
        let incorrect = 0;
        for (const vote of votes) {
          if (impostorIds.has(vote.targetId)) correct++;
          else incorrect++;
        }

        // Fold every recorded hold into the running accuracy average.
        let accuracySum = prev.averageHoldAccuracy * prev.holdSamples;
        let samples = prev.holdSamples;
        for (const player of players) {
          const avg = averageHoldTime(player);
          if (avg === null) continue;
          for (const time of player.holdTimes) {
            accuracySum += holdAccuracy(player.assignedHoldTime, time);
            samples++;
          }
        }

        const currentWinStreak = crewWon ? prev.currentWinStreak + 1 : 0;
        const next: Statistics = {
          gamesPlayed: prev.gamesPlayed + 1,
          wins: prev.wins + (crewWon ? 1 : 0),
          losses: prev.losses + (crewWon ? 0 : 1),
          timesChosenAsImpostor: prev.timesChosenAsImpostor + result.impostorIds.length,
          correctVotes: prev.correctVotes + correct,
          incorrectVotes: prev.incorrectVotes + incorrect,
          averageHoldAccuracy: samples > 0 ? accuracySum / samples : 0,
          holdSamples: samples,
          currentWinStreak,
          longestWinStreak: Math.max(prev.longestWinStreak, currentWinStreak),
          gamesByDifficulty: {
            ...prev.gamesByDifficulty,
            [difficulty]: prev.gamesByDifficulty[difficulty] + 1,
          },
        };
        void saveJson(STORAGE_KEYS.statistics, next);
        return next;
      });
    },
    []
  );

  const resetStats = useCallback(() => {
    setStats(DEFAULT_STATISTICS);
    void saveJson(STORAGE_KEYS.statistics, DEFAULT_STATISTICS);
  }, []);

  const value = useMemo(
    () => ({ stats, recordGame, resetStats }),
    [stats, recordGame, resetStats]
  );

  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
}

export function useStats(): StatsContextValue {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error('useStats must be used within StatsProvider');
  return ctx;
}

/** Returns the difficulty played most often, or null before any games. */
export function favoriteDifficulty(stats: Statistics): Difficulty | null {
  let best: Difficulty | null = null;
  let bestCount = 0;
  for (const [difficulty, count] of Object.entries(stats.gamesByDifficulty) as [
    Difficulty,
    number,
  ][]) {
    if (count > bestCount) {
      best = difficulty;
      bestCount = count;
    }
  }
  return best;
}
