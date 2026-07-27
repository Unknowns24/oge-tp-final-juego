import { Star } from "lucide-react";
import TokenStack from "./TokenStack";
import styles from "./Tile.module.css";

export default function Tile({ tile, category, players, desktopPosition, mobilePosition }) {
  return (
    <div
      className={`${styles.tile} ${tile.isStar ? styles.starTile : ""}`}
      style={{
        "--category": category.color,
        "--desktop-column": desktopPosition.column,
        "--desktop-row": desktopPosition.row,
        "--mobile-column": mobilePosition.column,
        "--mobile-row": mobilePosition.row,
      }}
    >
      <span className={styles.number}>{tile.number}</span>
      {tile.isStar && <Star className={styles.star} size={18} fill="currentColor" />}
      <TokenStack players={players} />
    </div>
  );
}
