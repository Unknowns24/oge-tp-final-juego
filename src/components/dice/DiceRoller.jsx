import { motion } from "framer-motion";
import { Dices } from "lucide-react";
import { useEffect, useState } from "react";
import { rollDie } from "../../utils/gameRules";
import styles from "./DiceRoller.module.css";

export default function DiceRoller({
  disabled = false,
  excludedValues = [],
  label = "Lanzar dado",
  onRoll,
  value,
}) {
  const [rolling, setRolling] = useState(false);
  const [face, setFace] = useState(value || 1);

  useEffect(() => {
    if (!rolling) {
      setFace(value || 1);
    }
  }, [rolling, value]);

  function handleRoll() {
    if (disabled || rolling) return;
    setRolling(true);
    let ticks = 0;
    const timer = window.setInterval(() => {
      setFace(rollDie());
      ticks += 1;
      if (ticks >= 9) {
        window.clearInterval(timer);
        const finalRoll = rollDie(excludedValues);
        setFace(finalRoll);
        setRolling(false);
        onRoll(finalRoll);
      }
    }, 80);
  }

  return (
    <button
      className={styles.diceButton}
      type="button"
      onClick={handleRoll}
      disabled={disabled || rolling}
      aria-label={label}
    >
      <motion.span
        className={styles.die}
        animate={
          rolling
            ? { rotateX: [0, 180, 360], rotateY: [0, 180, 360], scale: [1, 1.12, 1] }
            : { rotateX: 0, rotateY: 0, scale: 1 }
        }
        transition={
          rolling
            ? { duration: 0.65, ease: "linear", repeat: Infinity }
            : { duration: 0.18, ease: "easeOut" }
        }
      >
        {face}
      </motion.span>
      <span>
        <Dices size={18} />
        {rolling ? "Girando..." : label}
      </span>
    </button>
  );
}
