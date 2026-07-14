import { motion } from "framer-motion";
import styles from "./AchievementBadge.module.css";

export default function AchievementBadge({ category, active = false, compact = false }) {
  return (
    <motion.span
      className={`${styles.badge} ${active ? styles.active : ""} ${compact ? styles.compact : ""}`}
      style={{ "--accent": category.color }}
      initial={active ? { scale: 0.85, opacity: 0 } : false}
      animate={active ? { scale: 1, opacity: 1 } : false}
      title={category.achievement.description}
    >
      <span className={styles.gem} />
      {category.achievement.name}
    </motion.span>
  );
}
