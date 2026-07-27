import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, BadgeCheck, CircleAlert, Sparkles } from "lucide-react";
import styles from "./ResultModal.module.css";

function eventText(event) {
  switch (event) {
    case "earned":
      return "Logro obtenido para tu direccion.";
    case "stolen":
      return "Logro transferido desde un rival presente.";
    case "removed":
      return "Logro eliminado a un rival presente.";
    case "already-owned":
      return "Ya tenias este logro. No se acumula dos veces.";
    default:
      return null;
  }
}

export default function ResultModal({ result, onContinue }) {
  const positive = result.stockImpact >= 0;
  const EventIcon = result.isCorrect ? BadgeCheck : CircleAlert;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <motion.section
        className={`${styles.modal} ${result.isCorrect ? styles.good : styles.bad}`}
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={result.isCorrect ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, scale: [1, 1.02, 1] }}
      >
        <div className={styles.status}>
          <EventIcon />
          <span>{result.isCorrect ? "Excelente decision" : "Oops... la decision no fue la mejor"}</span>
        </div>
        <h2>
          {positive ? <ArrowUpRight /> : <ArrowDownRight />}
          Tus acciones {positive ? "subieron" : "bajaron"} {Math.abs(result.stockImpact)}%
        </h2>
        <div className={styles.stock}>
          <span>{result.stockBefore.toFixed(2)}</span>
          <strong>{result.stockAfter.toFixed(2)}</strong>
        </div>
        <p>{result.feedback}</p>
        {!result.isCorrect && (
          <p className={styles.recommended}>
            Opcion recomendada: <strong>{result.correctOption.id}</strong>. {result.correctSummary}
          </p>
        )}
        {eventText(result.achievementEvent) && (
          <div className={styles.event}>
            <Sparkles size={18} />
            {eventText(result.achievementEvent)}
          </div>
        )}
        {result.isCorrect && (
          <div className={styles.event}>
            <Sparkles size={18} />
            {result.bonusMovePending
              ? "Avanzaras dos casillas y responderas en la casilla de llegada."
              : "Continua respondiendo desde la casilla actual."}
          </div>
        )}
        <button type="button" onClick={onContinue}>
          {result.isCorrect
            ? result.bonusMovePending
              ? "Avanzar 2 casillas"
              : "Responder en esta casilla"
            : "Siguiente jugador"}
        </button>
      </motion.section>
    </div>
  );
}
