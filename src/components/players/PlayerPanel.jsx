import { TrendingDown, TrendingUp } from "lucide-react";
import AchievementBadge from "../achievements/AchievementBadge";
import AvatarIcon from "./AvatarIcon";
import StockSparkline from "./StockSparkline";
import styles from "./PlayerPanel.module.css";

export default function PlayerPanel({ player, categories, active = false }) {
  const last = player.stockHistory[player.stockHistory.length - 1] || 100;
  const previous = player.stockHistory[player.stockHistory.length - 2] || last;
  const rising = last >= previous;

  return (
    <article className={`${styles.panel} ${active ? styles.active : ""}`} style={{ "--player": player.color }}>
      <div className={styles.header}>
        <span className={styles.avatar}><AvatarIcon avatar={player.avatar} size={21} /></span>
        <div>
          <h3>{player.name}</h3>
          <p>Casilla {player.position || "inicio"}</p>
        </div>
      </div>
      <div className={styles.stock}>
        <span>Acciones</span>
        <strong className={rising ? styles.up : styles.down}>
          {rising ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {player.stockValue.toFixed(2)}
        </strong>
      </div>
      <StockSparkline values={player.stockHistory} color={player.color} />
      <div className={styles.achievements}>
        {categories.map((category) => (
          <AchievementBadge
            key={category.id}
            category={category}
            active={player.achievements.includes(category.id)}
            compact
          />
        ))}
      </div>
    </article>
  );
}
