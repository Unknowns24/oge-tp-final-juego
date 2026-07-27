import { Factory, Globe2, Hammer, RadioTower, Zap } from "lucide-react";
import {
  DESKTOP_BOARD_LAYOUT,
  getPerimeterPosition,
  MOBILE_BOARD_LAYOUT,
} from "../../utils/boardLayout";
import Tile from "./Tile";
import styles from "./Board.module.css";

export default function Board({ board, players, categories }) {
  return (
    <section className={styles.boardShell} aria-label="Circuito de 40 casillas">
      <div className={styles.grid}>
        <div className={styles.boardCenter}>
          <div className={styles.centerIcons}>
            <Factory />
            <Hammer />
            <Zap />
            <RadioTower />
            <Globe2 />
          </div>
          <strong>Gestion industrial global</strong>
          <span>Recorrido empresarial</span>
        </div>
        {board.map((tile) => {
          const category = categories.find((item) => item.id === tile.categoryId);
          return (
            <Tile
              key={tile.number}
              tile={tile}
              category={category}
              desktopPosition={getPerimeterPosition(
                tile.number,
                DESKTOP_BOARD_LAYOUT.columns,
                DESKTOP_BOARD_LAYOUT.rows,
              )}
              mobilePosition={getPerimeterPosition(
                tile.number,
                MOBILE_BOARD_LAYOUT.columns,
                MOBILE_BOARD_LAYOUT.rows,
              )}
              players={players.filter((player) => player.position === tile.number)}
            />
          );
        })}
      </div>
    </section>
  );
}
