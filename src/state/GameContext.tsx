import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import { createPlayers, resolveGame } from '../logic/gameLogic';
import { STORAGE_KEYS, saveJson } from '../services/storage';
import {
  DEFAULT_CONFIG,
  GameConfig,
  GamePhase,
  GameResult,
  Player,
  Vote,
} from '../types/game';

export interface GameState {
  config: GameConfig;
  players: Player[];
  phase: GamePhase;
  /** 1-based index of the current round while playing. */
  round: number;
  /** Index into players[] for whose turn it is (playing) or who sees their role (roleReveal). */
  turnIndex: number;
  /** Index into players[] for who is currently voting. */
  voterIndex: number;
  votes: Vote[];
  result: GameResult | null;
}

type GameAction =
  | { type: 'CONFIGURE'; config: GameConfig }
  | { type: 'START_GAME'; names: string[] }
  | { type: 'NEXT_ROLE' }
  | { type: 'BEGIN_PLAYING' }
  | { type: 'RECORD_HOLD'; seconds: number }
  | { type: 'TIME_UP' }
  | { type: 'BEGIN_VOTING' }
  | { type: 'CAST_VOTE'; targetId: string }
  | { type: 'FINISH_VOTING' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'RESET' };

const INITIAL_STATE: GameState = {
  config: DEFAULT_CONFIG,
  players: [],
  phase: 'setup',
  round: 1,
  turnIndex: 0,
  voterIndex: 0,
  votes: [],
  result: null,
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'CONFIGURE':
      return { ...state, config: action.config };

    case 'START_GAME': {
      void saveJson(STORAGE_KEYS.lastConfig, state.config);
      void saveJson(STORAGE_KEYS.lastPlayerNames, action.names);
      return {
        ...INITIAL_STATE,
        config: state.config,
        players: createPlayers(action.names, state.config),
        phase: 'roleReveal',
      };
    }

    case 'NEXT_ROLE': {
      const next = state.turnIndex + 1;
      if (next >= state.players.length) {
        return { ...state, turnIndex: 0 };
      }
      return { ...state, turnIndex: next };
    }

    case 'BEGIN_PLAYING':
      return { ...state, phase: 'playing', round: 1, turnIndex: 0 };

    case 'RECORD_HOLD': {
      if (state.phase !== 'playing') return state;
      const players = state.players.map((p, i) =>
        i === state.turnIndex ? { ...p, holdTimes: [...p.holdTimes, action.seconds] } : p
      );
      const nextTurn = state.turnIndex + 1;
      if (nextTurn < players.length) {
        return { ...state, players, turnIndex: nextTurn };
      }
      // Round complete.
      if (state.round < state.config.rounds) {
        return { ...state, players, round: state.round + 1, turnIndex: 0 };
      }
      return { ...state, players, phase: 'results', turnIndex: 0 };
    }

    case 'TIME_UP':
      if (state.phase !== 'playing') return state;
      return { ...state, phase: 'results', turnIndex: 0 };

    case 'BEGIN_VOTING':
      return { ...state, phase: 'voting', voterIndex: 0, votes: [] };

    case 'CAST_VOTE': {
      if (state.phase !== 'voting') return state;
      const voter = state.players[state.voterIndex];
      if (!voter) return state;
      const votes = [...state.votes, { voterId: voter.id, targetId: action.targetId }];
      const nextVoter = state.voterIndex + 1;
      if (nextVoter < state.players.length) {
        return { ...state, votes, voterIndex: nextVoter };
      }
      return { ...state, votes, voterIndex: nextVoter, result: resolveGame(state.players, votes) };
    }

    case 'FINISH_VOTING':
      if (!state.result) return state;
      return { ...state, phase: 'reveal' };

    case 'PLAY_AGAIN': {
      // Same crew, fresh roles and times.
      const names = state.players.map((p) => p.name);
      return {
        ...INITIAL_STATE,
        config: state.config,
        players: createPlayers(names, state.config),
        phase: 'roleReveal',
      };
    }

    case 'RESET':
      return { ...INITIAL_STATE, config: state.config };

    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  configure: (config: GameConfig) => void;
  startGame: (names: string[]) => void;
  nextRole: () => void;
  beginPlaying: () => void;
  recordHold: (seconds: number) => void;
  timeUp: () => void;
  beginVoting: () => void;
  castVote: (targetId: string) => void;
  finishVoting: () => void;
  playAgain: () => void;
  reset: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      configure: (config) => dispatch({ type: 'CONFIGURE', config }),
      startGame: (names) => dispatch({ type: 'START_GAME', names }),
      nextRole: () => dispatch({ type: 'NEXT_ROLE' }),
      beginPlaying: () => dispatch({ type: 'BEGIN_PLAYING' }),
      recordHold: (seconds) => dispatch({ type: 'RECORD_HOLD', seconds }),
      timeUp: () => dispatch({ type: 'TIME_UP' }),
      beginVoting: () => dispatch({ type: 'BEGIN_VOTING' }),
      castVote: (targetId) => dispatch({ type: 'CAST_VOTE', targetId }),
      finishVoting: () => dispatch({ type: 'FINISH_VOTING' }),
      playAgain: () => dispatch({ type: 'PLAY_AGAIN' }),
      reset: () => dispatch({ type: 'RESET' }),
    }),
    [state]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
