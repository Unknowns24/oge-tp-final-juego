import { describe, expect, it } from "vitest";
import categories from "../data/categories.json";
import { buildBoard, getTile } from "../utils/gameRules";
import { gameReducer, initialGameState } from "./useGameReducer";

function makePlayer(id, position, achievements = []) {
  return {
    id,
    name: id,
    color: "#38BDF8",
    avatar: "factory",
    position,
    achievements,
    stockValue: 100,
    stockHistory: [100],
    answers: 0,
    correctAnswers: 0,
  };
}

function makeQuestion(categoryId) {
  return {
    id: `test-${categoryId}`,
    categoryId,
    title: "Pregunta de prueba",
    context: "Contexto",
    question: "Que opcion corresponde?",
    correctSummary: "Resumen correcto.",
    options: [
      {
        id: "A",
        text: "Correcta",
        isCorrect: true,
        feedback: "Bien.",
        stockImpact: 5,
      },
      {
        id: "B",
        text: "Incorrecta",
        isCorrect: false,
        feedback: "Mal.",
        stockImpact: -5,
      },
    ],
  };
}

function makePlayingState(position = 8) {
  const board = buildBoard(categories);
  const tile = getTile(board, position);

  return {
    ...initialGameState,
    phase: "playing",
    board,
    players: [makePlayer("player-1", position), makePlayer("player-2", 1)],
    turnIndex: 0,
    turnNumber: 1,
    pendingRoll: 4,
    currentQuestion: makeQuestion(tile.categoryId),
  };
}

function answer(state, optionIndex) {
  return gameReducer(state, {
    type: "ANSWER_QUESTION",
    option: state.currentQuestion.options[optionIndex],
  });
}

function completeBonusMove(state) {
  let next = gameReducer(state, { type: "BEGIN_BONUS_MOVE" });
  next = gameReducer(next, { type: "ADVANCE_STEP" });
  next = gameReducer(next, { type: "ADVANCE_STEP" });
  return gameReducer(next, { type: "FINISH_MOVE" });
}

describe("cadena de preguntas del turno", () => {
  it("mantiene la posicion hasta confirmar el feedback y luego avanza dos casillas", () => {
    const answered = answer(makePlayingState(8), 0);

    expect(answered.players[0].position).toBe(8);
    expect(answered.lastResult.bonusMovePending).toBe(true);
    expect(answered.pendingRoll).toBe(4);

    const moved = completeBonusMove(answered);

    expect(moved.players[0].position).toBe(10);
    expect(moved.currentQuestion.categoryId).toBe(getTile(moved.board, 10).categoryId);
    expect(moved.pendingRoll).toBe(4);
    expect(moved.isAnimatingMove).toBe(false);
  });

  it("permite encadenar varios aciertos sin habilitar otro lanzamiento", () => {
    let state = completeBonusMove(answer(makePlayingState(8), 0));
    state = {
      ...state,
      currentQuestion: makeQuestion(getTile(state.board, state.players[0].position).categoryId),
    };
    state = completeBonusMove(answer(state, 0));

    expect(state.players[0].position).toBe(12);
    expect(state.pendingRoll).toBe(4);
    expect(state.currentQuestion).not.toBeNull();
  });

  it("cambia de jugador y libera el dado solamente despues de un error", () => {
    const state = {
      ...makePlayingState(8),
      roundRolls: { "player-1": 4 },
    };
    const answered = answer(state, 1);

    expect(answered.lastResult.isCorrect).toBe(false);
    expect(answered.pendingRoll).toBe(4);

    const nextTurn = gameReducer(answered, { type: "NEXT_TURN" });

    expect(nextTurn.turnIndex).toBe(1);
    expect(nextTurn.pendingRoll).toBeNull();
    expect(nextTurn.roundRolls).toEqual({ "player-1": 4 });
    expect(nextTurn.currentQuestion).toBeNull();
    expect(nextTurn.lastResult).toBeNull();
  });

  it("registra las tiradas de cada jugador y las libera al comenzar otra ronda", () => {
    let state = {
      ...makePlayingState(8),
      pendingRoll: null,
      currentQuestion: null,
      roundRolls: {},
    };

    state = gameReducer(state, { type: "BEGIN_MOVE", roll: 4 });
    expect(state.roundRolls).toEqual({ "player-1": 4 });

    state = gameReducer(state, { type: "NEXT_TURN" });
    state = gameReducer(state, { type: "BEGIN_MOVE", roll: 2 });
    expect(state.roundRolls).toEqual({ "player-1": 4, "player-2": 2 });

    state = gameReducer(state, { type: "NEXT_TURN" });
    expect(state.turnIndex).toBe(0);
    expect(state.turnNumber).toBe(2);
    expect(state.roundRolls).toEqual({});
  });

  it("hace circular el avance adicional desde la casilla 40 hasta la 2", () => {
    const moved = completeBonusMove(answer(makePlayingState(40), 0));

    expect(moved.players[0].position).toBe(2);
    expect(moved.currentQuestion.categoryId).toBe(getTile(moved.board, 2).categoryId);
  });

  it("resuelve el logro de una estrella antes del avance adicional", () => {
    const state = makePlayingState(5);
    const categoryId = getTile(state.board, 5).categoryId;
    const answered = answer(state, 0);

    expect(answered.players[0].achievements).toContain(categoryId);
    expect(answered.lastResult.achievementEvent).toBe("earned");
    expect(answered.players[0].position).toBe(5);

    const moved = completeBonusMove(answered);
    expect(moved.players[0].position).toBe(7);
  });

  it("normaliza un acierto guardado por la version anterior sin duplicar el avance", () => {
    const legacyState = {
      ...makePlayingState(10),
      currentQuestion: null,
      lastResult: {
        isCorrect: true,
        bonusSteps: 2,
      },
    };

    let loaded = gameReducer(initialGameState, { type: "LOAD_GAME", state: legacyState });
    expect(loaded.lastResult.bonusMovePending).toBe(false);

    loaded = gameReducer(loaded, { type: "OPEN_CURRENT_QUESTION" });
    expect(loaded.players[0].position).toBe(10);
    expect(loaded.currentQuestion.categoryId).toBe(getTile(loaded.board, 10).categoryId);
  });
});
