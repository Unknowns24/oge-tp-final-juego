import { Star } from "lucide-react";
import TokenStack from "./TokenStack";
import styles from "./Tile.module.css";

export default function Tile({ tile, category, players }) {
  const row = Math.floor((tile.number - 1) / 8);
  const rawColumn = (tile.number - 1) % 8;
  const column = row % 2 === 0 ? rawColumn : 7 - rawColumn;

  return (
    <div
      className={`${styles.tile} ${tile.isStar ? styles.starTile : ""}`}
      style={{
        "--category": category.color,
        gridColumn: column + 1,
        gridRow: row + 1,
      }}
    >
      <span className={styles.number}>{tile.number}</span>
      {tile.isStar && <Star className={styles.star} size={18} fill="currentColor" />}
      <TokenStack players={players} />
    </div>
  );
}
