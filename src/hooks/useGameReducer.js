import { useEffect, useReducer } from "react";
import categories from "../data/categories.json";
import decisions from "../data/decisions.json";
import { addAchievement, getEligibleRivals, removeAchievement, transferAchievement } from "../utils/achievements";
import { appendStockHistory } from "../utils/stock";
import { buildBoard, detectWinner, getTile, moveCircular } from "../utils/gameRules";
import { normalizeAvatar, PLAYER_AVATARS, PLAYER_COLORS } from "../utils/playerOptions";
import { getCorrectOption, getDecisionForCategory } from "../utils/questions";

export const STORAGE_KEY = "techint-carrera-empresarial-save-v1";

const palette = PLAYER_COLORS.map((option) => option.value);
const avatars = PLAYER_AVATARS.map((option) => option.value);

export const initialGameState = {
  phase: "setup",
  players: [],
  turnIndex: 0,
  turnNumber: 1,
  board: buildBoard(categories),
  currentQuestion: null,
  pendingRoll: null,
  roundRolls: {},
  isAnimatingMove: false,
  lastResult: null,
  winner: null,
  orderRolls: null,
  usedDecisionIdsByCategory: {},
  pendingAchievement: null,
};

function createPlayers(setupPlayers) {
  return setupPlayers.map((player, index) => ({
    id: `player-${index + 1}`,
    name: player.name.trim() || `Jugador ${index + 1}`,
    color: player.color || palette[index],
    avatar: normalizeAvatar(player.avatar || avatars[index]),
    position: 0,
    achievements: [],
    stockValue: 100,
    stockHistory: [100],
    answers: 0,
    correctAnswers: 0,
  }));
}

function getNextTurnState(state, players) {
  const nextTurnIndex = (state.turnIndex + 1) % players.length;
  return {
    ...state,
    players,
    turnIndex: nextTurnIndex,
    turnNumber: nextTurnIndex === 0 ? state.turnNumber + 1 : state.turnNumber,
    pendingRoll: null,
    roundRolls: nextTurnIndex === 0 ? {} : state.roundRolls,
    currentQuestion: null,
    lastResult: null,
    pendingAchievement: null,
  };
}

function getQuestionUpdate(state, position) {
  const tile = getTile(state.board, position);
  const usedIds = state.usedDecisionIdsByCategory[tile.categoryId] || [];
  const decision = getDecisionForCategory(decisions, tile.categoryId, usedIds);

  return {
    currentQuestion: decision,
    usedDecisionIdsByCategory: {
      ...state.usedDecisionIdsByCategory,
      [tile.categoryId]: [...usedIds.slice(-4), decision.id],
    },
  };
}

function normalizeLoadedState(savedState) {
  const board = buildBoard(categories);
  let normalized = {
    ...savedState,
    board,
    roundRolls: savedState.roundRolls || {},
    isAnimatingMove: false,
    lastResult:
      savedState.lastResult?.isCorrect && savedState.lastResult.bonusMovePending == null
        ? { ...savedState.lastResult, bonusMovePending: false }
        : savedState.lastResult,
  };

  if (
    savedState.isAnimatingMove
    && !normalized.currentQuestion
    && !normalized.lastResult
    && normalized.players?.[normalized.turnIndex]?.position
  ) {
    normalized = {
      ...normalized,
      ...getQuestionUpdate(normalized, normalized.players[normalized.turnIndex].position),
    };
  }

  return normalized;
}

function sortByRollHistory(players, history) {
  return [...players].sort((a, b) => {
    const aHistory = history[a.id] || [];
    const bHistory = history[b.id] || [];
    const max = Math.max(aHistory.length, bHistory.length);
    for (let index = 0; index < max; index += 1) {
      const diff = (bHistory[index] ?? -1) - (aHistory[index] ?? -1);
      if (diff !== 0) return diff;
    }
    return a.name.localeCompare(b.name);
  });
}

function findHistoryTies(playerIds, history) {
  const groups = playerIds.reduce((acc, playerId) => {
    const key = JSON.stringify(history[playerId] || []);
    acc[key] = acc[key] || [];
    acc[key].push(playerId);
    return acc;
  }, {});

  return Object.values(groups).filter((group) => group.length > 1);
}

function reduceOrderRoll(state, action) {
  const orderRolls = state.orderRolls;
  const currentRolls = {
    ...orderRolls.currentRolls,
    [action.playerId]: action.roll,
  };
  const history = {
    ...orderRolls.history,
    [action.playerId]: [...(orderRolls.history[action.playerId] || []), action.roll],
  };
  const activeDone = orderRolls.activePlayerIds.every((id) => currentRolls[id]);

  if (!activeDone) {
    return { ...state, orderRolls: { ...orderRolls, currentRolls, history } };
  }

  const tiedGroups = findHistoryTies(orderRolls.activePlayerIds, history);
  const tiedPlayerIds = tiedGroups.flat();

  if (tiedPlayerIds.length > 0) {
    return {
      ...state,
      orderRolls: {
        ...orderRolls,
        round: orderRolls.round + 1,
        activePlayerIds: tiedPlayerIds,
        currentRolls: {},
        history,
        message: "Empate detectado: solo vuelven a lanzar los jugadores igualados.",
      },
    };
  }

  return {
    ...state,
    orderRolls: {
      ...orderRolls,
      currentRolls,
      history,
      activePlayerIds: [],
      complete: true,
      orderedPlayers: sortByRollHistory(state.players, history),
      message: "Orden definitivo confirmado.",
    },
  };
}

function applyQuestionResult(state, action) {
  const player = state.players[state.turnIndex];
  const selected = action.option;
  const isCorrect = selected.isCorrect;
  const tile = getTile(state.board, player.position);
  const category = categories.find((item) => item.id === tile.categoryId);
  const beforeStock = player.stockValue;

  let players = state.players.map((entry) => {
    if (entry.id !== player.id) return entry;
    const withStock = appendStockHistory(entry, selected.stockImpact);
    return {
      ...withStock,
      answers: withStock.answers + 1,
      correctAnswers: withStock.correctAnswers + (isCorrect ? 1 : 0),
    };
  });

  const updatedPlayer = players.find((entry) => entry.id === player.id);
  const correctOption = getCorrectOption(state.currentQuestion);
  const baseResult = {
    option: selected,
    isCorrect,
    bonusSteps: isCorrect ? 2 : 0,
    bonusMovePending: isCorrect,
    feedback: selected.feedback,
    correctSummary: state.currentQuestion.correctSummary,
    correctOption,
    stockBefore: beforeStock,
    stockAfter: updatedPlayer.stockValue,
    stockImpact: selected.stockImpact,
    category,
    tile,
    achievementEvent: null,
  };

  if (!isCorrect) {
    return {
      ...state,
      players,
      lastResult: baseResult,
      currentQuestion: null,
    };
  }

  const playerBeforeBonus = players.find((entry) => entry.id === player.id);
  const eligibleRivals = tile.isStar
    ? getEligibleRivals(players, playerBeforeBonus, tile.categoryId)
    : [];

  if (tile.isStar) {
    const currentPlayer = players.find((entry) => entry.id === player.id);
    const playerHasAchievement = currentPlayer.achievements.includes(tile.categoryId);

    if (eligibleRivals.length > 0) {
      return {
        ...state,
        players,
        lastResult: {
          ...baseResult,
          achievementEvent: playerHasAchievement ? "remove-choice" : "steal-choice",
        },
        currentQuestion: null,
        pendingAchievement: {
          categoryId: tile.categoryId,
          mode: playerHasAchievement ? "remove" : "steal",
          rivalIds: eligibleRivals.map((rival) => rival.id),
        },
      };
    }

    if (!playerHasAchievement) {
      players = players.map((entry) =>
        entry.id === player.id ? addAchievement(entry, tile.categoryId) : entry,
      );
      const winner = players.find((entry) => entry.id === player.id && detectWinner(entry, categories));
      return {
        ...state,
        players,
        winner: winner || null,
        phase: winner ? "final" : state.phase,
        lastResult: { ...baseResult, achievementEvent: "earned" },
        currentQuestion: null,
      };
    }

    return {
      ...state,
      players,
      lastResult: { ...baseResult, achievementEvent: "already-owned" },
      currentQuestion: null,
    };
  }

  return {
    ...state,
    players,
    lastResult: baseResult,
    currentQuestion: null,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "START_ORDER": {
      const players = createPlayers(action.players);
      return {
        ...initialGameState,
        phase: "ordering",
        players,
        orderRolls: {
          round: 1,
          activePlayerIds: players.map((player) => player.id),
          currentRolls: {},
          history: {},
          complete: false,
          orderedPlayers: [],
          message: "Cada direccion lanza una vez para definir el orden.",
        },
      };
    }
    case "LOAD_GAME":
      return normalizeLoadedState(action.state);
    case "CLEAR_SAVE":
      localStorage.removeItem(STORAGE_KEY);
      return initialGameState;
    case "ROLL_ORDER":
      return reduceOrderRoll(state, action);
    case "BEGIN_GAME":
      return {
        ...state,
        players: state.orderRolls.orderedPlayers,
        phase: "playing",
        turnIndex: 0,
        turnNumber: 1,
      };
    case "ROLL_TURN": {
      const player = state.players[state.turnIndex];
      const nextPosition = moveCircular(player.position, action.roll);
      const movedPlayers = state.players.map((entry) =>
        entry.id === player.id ? { ...entry, position: nextPosition } : entry,
      );
      const tile = getTile(state.board, nextPosition);
      const usedIds = state.usedDecisionIdsByCategory[tile.categoryId] || [];
      const decision = getDecisionForCategory(decisions, tile.categoryId, usedIds);
      return {
        ...state,
        players: movedPlayers,
        pendingRoll: action.roll,
        roundRolls: {
          ...state.roundRolls,
          [player.id]: action.roll,
        },
        currentQuestion: decision,
        lastResult: null,
        usedDecisionIdsByCategory: {
          ...state.usedDecisionIdsByCategory,
          [tile.categoryId]: [...usedIds.slice(-4), decision.id],
        },
      };
    }
    case "BEGIN_MOVE": {
      const player = state.players[state.turnIndex];
      return {
        ...state,
        pendingRoll: action.roll,
        roundRolls: {
          ...state.roundRolls,
          [player.id]: action.roll,
        },
        isAnimatingMove: true,
        currentQuestion: null,
        lastResult: null,
      };
    }
    case "BEGIN_BONUS_MOVE":
      return {
        ...state,
        isAnimatingMove: true,
        currentQuestion: null,
        lastResult: null,
      };
    case "ADVANCE_STEP": {
      const player = state.players[state.turnIndex];
      return {
        ...state,
        players: state.players.map((entry) =>
          entry.id === player.id ? { ...entry, position: moveCircular(entry.position, 1) } : entry,
        ),
      };
    }
    case "FINISH_MOVE": {
      const player = state.players[state.turnIndex];
      return {
        ...state,
        isAnimatingMove: false,
        ...getQuestionUpdate(state, player.position),
      };
    }
    case "OPEN_CURRENT_QUESTION": {
      const player = state.players[state.turnIndex];
      return {
        ...state,
        lastResult: null,
        ...getQuestionUpdate(state, player.position),
      };
    }
    case "ANSWER_QUESTION":
      return applyQuestionResult(state, action);
    case "RESOLVE_ACHIEVEMENT": {
      const currentPlayer = state.players[state.turnIndex];
      const { categoryId, mode } = state.pendingAchievement;
      const players =
        mode === "steal"
          ? transferAchievement(state.players, action.rivalId, currentPlayer.id, categoryId)
          : state.players.map((player) =>
              player.id === action.rivalId ? removeAchievement(player, categoryId) : player,
            );
      const winner = players.find((player) => player.id === currentPlayer.id && detectWinner(player, categories));
      return {
        ...state,
        players,
        winner: winner || null,
        phase: winner ? "final" : state.phase,
        pendingAchievement: null,
        lastResult: {
          ...state.lastResult,
          achievementEvent: mode === "steal" ? "stolen" : "removed",
          affectedRivalId: action.rivalId,
        },
      };
    }
    case "NEXT_TURN":
      return getNextTurnState(state, state.players);
    case "RESET_GAME":
      localStorage.removeItem(STORAGE_KEY);
      return initialGameState;
    default:
      return state;
  }
}

export function loadSavedGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useGameReducer() {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);

  useEffect(() => {
    if ((state.phase === "playing" || state.phase === "final") && !state.isAnimatingMove) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state]);

  return { state, dispatch, categories };
}
