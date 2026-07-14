import styles from "./TokenStack.module.css";

export default function TokenStack({ players }) {
  if (players.length === 0) return null;

  return (
    <div className={styles.stack} aria-label={`${players.length} fichas en esta casilla`}>
      {players.map((player, index) => (
        <span
          className={styles.token}
          key={player.id}
          style={{
            "--player": player.color,
            transform: `translate(${(index % 2) * 14}px, ${Math.floor(index / 2) * 13}px)`,
          }}
          title={player.name}
        >
          {player.name.slice(0, 1).toUpperCase()}
        </span>
      ))}
    </div>
  );
}
