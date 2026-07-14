import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
  Cpu,
  Factory,
  GitBranch,
  Handshake,
  Network,
  Play,
  RotateCcw,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import AchievementBadge from "./components/achievements/AchievementBadge";
import RivalSelectModal from "./components/achievements/RivalSelectModal";
import Board from "./components/board/Board";
import DiceRoller from "./components/dice/DiceRoller";
import Confetti from "./components/feedback/Confetti";
import ResultModal from "./components/feedback/ResultModal";
import PlayerPanel from "./components/players/PlayerPanel";
import StockSparkline from "./components/players/StockSparkline";
import QuestionModal from "./components/questions/QuestionModal";
import { loadSavedGame, useGameReducer } from "./hooks/useGameReducer";
import styles from "./App.module.css";

const iconMap = { UsersRound, GitBranch, Handshake, Network, Cpu };
const playerColors = ["#38BDF8", "#F97316", "#22C55E", "#A78BFA"];
const avatarNames = ["Acero", "Energia", "Obra", "Mercado"];

function CategoryIcon({ name, size = 18 }) {
  const Icon = iconMap[name] || BadgeCheck;
  return <Icon size={size} />;
}

function SetupScreen({ onStart, onContinue, hasSave }) {
  const [count, setCount] = useState(2);
  const [players, setPlayers] = useState(
    Array.from({ length: 4 }, (_, index) => ({
      name: `Direccion ${index + 1}`,
      color: playerColors[index],
      avatar: avatarNames[index],
    })),
  );

  const activePlayers = players.slice(0, count);
  const colorsAreUnique = new Set(activePlayers.map((player) => player.color)).size === activePlayers.length;
  const canStart = colorsAreUnique && activePlayers.every((player) => player.name.trim().length > 0);

  function updatePlayer(index, patch) {
    setPlayers((current) => current.map((player, itemIndex) => (itemIndex === index ? { ...player, ...patch } : player)));
  }

  return (
    <motion.main className={styles.setup} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}><Factory size={18} /> Juego universitario de gestion</span>
          <h1>Techint: Carrera Empresarial</h1>
          <p>
            Competi por turnos al frente de una direccion industrial. Responde decisiones de organizacion,
            gana logros por categoria y observa como reacciona el valor simbolico de tus acciones.
          </p>
        </div>
        <div className={styles.setupCard}>
          <label>
            Cantidad de jugadores
            <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
              <option value={2}>2 jugadores</option>
              <option value={3}>3 jugadores</option>
              <option value={4}>4 jugadores</option>
            </select>
          </label>
          <div className={styles.playerSetupGrid}>
            {activePlayers.map((player, index) => (
              <article className={styles.playerSetup} key={index} style={{ "--player": player.color }}>
                <span>{index + 1}</span>
                <label>
                  Nombre
                  <input value={player.name} onChange={(event) => updatePlayer(index, { name: event.target.value })} />
                </label>
                <label>
                  Color
                  <select value={player.color} onChange={(event) => updatePlayer(index, { color: event.target.value })}>
                    {playerColors.map((color) => (
                      <option key={color} value={color}>{color}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Avatar
                  <select value={player.avatar} onChange={(event) => updatePlayer(index, { avatar: event.target.value })}>
                    {avatarNames.map((avatar) => (
                      <option key={avatar} value={avatar}>{avatar}</option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
          </div>
          {!colorsAreUnique && <p className={styles.warning}>Cada jugador debe tener un color diferente.</p>}
          <button className={styles.primaryButton} type="button" disabled={!canStart} onClick={() => onStart(activePlayers)}>
            <Play size={18} /> Comenzar partida
          </button>
          {hasSave && (
            <button className={styles.secondaryButton} type="button" onClick={onContinue}>
              Continuar partida
            </button>
          )}
        </div>
      </section>
    </motion.main>
  );
}

function OrderScreen({ state, dispatch }) {
  const activeId = state.orderRolls.activePlayerIds.find((id) => !state.orderRolls.currentRolls[id]);
  const activePlayer = state.players.find((player) => player.id === activeId);
  const orderedPreview = state.orderRolls.complete ? state.orderRolls.orderedPlayers : [];

  return (
    <main className={styles.page}>
      <section className={styles.orderPanel}>
        <p className={styles.eyebrow}><ShieldCheck size={18} /> Determinacion del orden</p>
        <h1>Ronda de dados {state.orderRolls.round}</h1>
        <p>{state.orderRolls.message}</p>
        {!state.orderRolls.complete && activePlayer && (
          <div className={styles.orderCurrent} style={{ "--player": activePlayer.color }}>
            <span>{activePlayer.name.slice(0, 1).toUpperCase()}</span>
            <div>
              <h2>{activePlayer.name}</h2>
              <p>Debe lanzar el dado.</p>
            </div>
            <DiceRoller label="Lanzar por orden" onRoll={(roll) => dispatch({ type: "ROLL_ORDER", playerId: activePlayer.id, roll })} />
          </div>
        )}
        <div className={styles.rollGrid}>
          {state.players.map((player) => {
            const history = state.orderRolls.history[player.id] || [];
            return (
              <article key={player.id} style={{ "--player": player.color }}>
                <strong>{player.name}</strong>
                <span>{history.length ? history.join(" / ") : "Pendiente"}</span>
              </article>
            );
          })}
        </div>
        {state.orderRolls.complete && (
          <motion.div className={styles.finalOrder} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <h2>Orden definitivo</h2>
            {orderedPreview.map((player, index) => (
              <p key={player.id}><strong>{index + 1}.</strong> {player.name}</p>
            ))}
            <button className={styles.primaryButton} type="button" onClick={() => dispatch({ type: "BEGIN_GAME" })}>
              Iniciar tablero
            </button>
          </motion.div>
        )}
      </section>
    </main>
  );
}

function GameScreen({ state, dispatch, categories }) {
  const currentPlayer = state.players[state.turnIndex];
  const currentCategory = state.currentQuestion
    ? categories.find((category) => category.id === state.currentQuestion.categoryId)
    : null;
  const missing = categories.filter((category) => !currentPlayer.achievements.includes(category.id));

  async function handleRoll(roll) {
    dispatch({ type: "BEGIN_MOVE", roll });
    for (let index = 0; index < roll; index += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      dispatch({ type: "ADVANCE_STEP" });
    }
    await new Promise((resolve) => window.setTimeout(resolve, 180));
    dispatch({ type: "FINISH_MOVE" });
  }

  return (
    <main className={styles.game}>
      <section className={styles.topBar}>
        <div>
          <p className={styles.eyebrow}><Building2 size={18} /> Turno {state.turnNumber}</p>
          <h1>{currentPlayer.name}</h1>
        </div>
        <button className={styles.resetButton} type="button" onClick={() => dispatch({ type: "RESET_GAME" })}>
          <RotateCcw size={17} /> Reiniciar
        </button>
      </section>
      <section className={styles.gameLayout}>
        <aside className={styles.leftRail}>
          <div className={styles.currentCard} style={{ "--player": currentPlayer.color }}>
            <span className={styles.avatarBig}>{currentPlayer.name.slice(0, 1).toUpperCase()}</span>
            <h2>{currentPlayer.name}</h2>
            <p>Casilla actual: {currentPlayer.position || "inicio"}</p>
            <DiceRoller
              disabled={state.isAnimatingMove || Boolean(state.currentQuestion) || Boolean(state.lastResult) || Boolean(state.pendingAchievement)}
              label={state.isAnimatingMove ? "Avanzando..." : "Lanzar turno"}
              value={state.pendingRoll || 1}
              onRoll={handleRoll}
            />
            <div className={styles.missing}>
              <strong>Faltan</strong>
              {missing.map((category) => (
                <span key={category.id} style={{ "--category": category.color }}>{category.achievement.name}</span>
              ))}
            </div>
          </div>
          <div className={styles.legend}>
            <h3>Leyenda</h3>
            {categories.map((category) => (
              <p key={category.id} style={{ "--category": category.color }}>
                <CategoryIcon name={category.icon} />
                {category.name}
              </p>
            ))}
          </div>
        </aside>
        <Board board={state.board} players={state.players} categories={categories} />
        <aside className={styles.playerRail}>
          {state.players.map((player, index) => (
            <PlayerPanel key={player.id} player={player} categories={categories} active={index === state.turnIndex} />
          ))}
        </aside>
      </section>
      <AnimatePresence>
        {state.currentQuestion && currentCategory && (
          <QuestionModal
            question={state.currentQuestion}
            category={currentCategory}
            onAnswer={(option) => dispatch({ type: "ANSWER_QUESTION", option })}
          />
        )}
        {state.pendingAchievement && (
          <RivalSelectModal
            players={state.players}
            categories={categories}
            pendingAchievement={state.pendingAchievement}
            onSelect={(rivalId) => dispatch({ type: "RESOLVE_ACHIEVEMENT", rivalId })}
          />
        )}
        {state.lastResult && !state.pendingAchievement && state.phase === "playing" && (
          <ResultModal result={state.lastResult} onContinue={() => dispatch({ type: "NEXT_TURN" })} />
        )}
      </AnimatePresence>
    </main>
  );
}

function FinalScreen({ state, categories, dispatch }) {
  const winner = state.winner;
  const stockLeader = useMemo(
    () => [...state.players].sort((a, b) => b.stockValue - a.stockValue)[0],
    [state.players],
  );

  return (
    <main className={styles.finalPage}>
      <Confetti />
      <section className={styles.finalCard}>
        <p className={styles.eyebrow}><BadgeCheck size={18} /> Partida finalizada</p>
        <h1>Gano {winner.name}</h1>
        <p>
          Completo un logro de cada categoria y cerro la gestion con acciones en
          <strong> {winner.stockValue.toFixed(2)}</strong>.
        </p>
        <div className={styles.finalGrid}>
          <article>
            <h2>Logros del ganador</h2>
            <div className={styles.finalBadges}>
              {categories.map((category) => (
                <AchievementBadge key={category.id} category={category} active={winner.achievements.includes(category.id)} />
              ))}
            </div>
            <StockSparkline values={winner.stockHistory} color={winner.color} />
            <p>Aciertos: {winner.answers ? Math.round((winner.correctAnswers / winner.answers) * 100) : 0}%</p>
          </article>
          <article>
            <h2>Comparacion general</h2>
            {state.players.map((player) => (
              <div className={styles.rankRow} key={player.id} style={{ "--player": player.color }}>
                <span>{player.name}</span>
                <strong>{player.stockValue.toFixed(2)}</strong>
              </div>
            ))}
            <p className={styles.stockLeader}>
              Reconocimiento accionario: <strong>{stockLeader.name}</strong>
            </p>
          </article>
        </div>
        <div className={styles.finalActions}>
          <button className={styles.primaryButton} type="button" onClick={() => dispatch({ type: "RESET_GAME" })}>Jugar nuevamente</button>
          <button className={styles.secondaryButton} type="button" onClick={() => dispatch({ type: "RESET_GAME" })}>Volver al inicio</button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const { state, dispatch, categories } = useGameReducer();
  const savedGame = loadSavedGame();

  return (
    <>
      {state.phase === "setup" && (
        <SetupScreen
          hasSave={Boolean(savedGame)}
          onStart={(players) => dispatch({ type: "START_ORDER", players })}
          onContinue={() => dispatch({ type: "LOAD_GAME", state: savedGame })}
        />
      )}
      {state.phase === "ordering" && state.orderRolls && (
        <OrderScreen state={state} dispatch={dispatch} />
      )}
      {state.phase === "playing" && <GameScreen state={state} dispatch={dispatch} categories={categories} />}
      {state.phase === "final" && state.winner && <FinalScreen state={state} categories={categories} dispatch={dispatch} />}
    </>
  );
}
