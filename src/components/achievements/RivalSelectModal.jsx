import { motion } from "framer-motion";
import AvatarIcon from "../players/AvatarIcon";
import AchievementBadge from "./AchievementBadge";
import styles from "./RivalSelectModal.module.css";

export default function RivalSelectModal({ players, categories, pendingAchievement, onSelect }) {
  const rivals = players.filter((player) => pendingAchievement.rivalIds.includes(player.id));
  const category = categories.find((item) => item.id === pendingAchievement.categoryId);
  const verb = pendingAchievement.mode === "steal" ? "robar" : "quitar";

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <motion.section
        className={styles.modal}
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
      >
        <p className={styles.kicker}>Casilla estrella</p>
        <h2>Elegir rival para {verb} el logro</h2>
        <p className={styles.copy}>
          Hay rivales en esta casilla con <strong>{category.achievement.name}</strong>.
          Selecciona una direccion para aplicar la regla.
        </p>
        <div className={styles.rivals}>
          {rivals.map((player) => (
            <article className={styles.rival} key={player.id} style={{ "--player": player.color }}>
              <div className={styles.identity}>
                <span className={styles.avatar}><AvatarIcon avatar={player.avatar} size={21} /></span>
                <div>
                  <h3>{player.name}</h3>
                  <p>{player.achievements.length} logros</p>
                </div>
              </div>
              <div className={styles.badges}>
                {categories.map((item) => (
                  <AchievementBadge
                    key={item.id}
                    category={item}
                    active={player.achievements.includes(item.id)}
                    compact
                  />
                ))}
              </div>
              <button type="button" onClick={() => onSelect(player.id)}>
                Seleccionar
              </button>
            </article>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
