import { Factory, Globe2, Hammer, RadioTower, Zap } from "lucide-react";
import Tile from "./Tile";
import styles from "./Board.module.css";

export default function Board({ board, players, categories }) {
  return (
    <section className={styles.boardShell} aria-label="Tablero de 40 casillas">
      <div className={styles.boardCenter}>
        <Factory />
        <Hammer />
        <Zap />
        <RadioTower />
        <Globe2 />
        <strong>Gestion industrial global</strong>
      </div>
      <div className={styles.grid}>
        {board.map((tile) => {
          const category = categories.find((item) => item.id === tile.categoryId);
          return (
            <Tile
              key={tile.number}
              tile={tile}
              category={category}
              players={players.filter((player) => player.position === tile.number)}
            />
          );
        })}
      </div>
    </section>
  );
}
