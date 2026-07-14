import styles from "./StockSparkline.module.css";

export default function StockSparkline({ values, color = "#38BDF8" }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(1, max - min);
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 100;
      const y = 36 - ((value - min) / spread) * 32;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg className={styles.spark} viewBox="0 0 100 40" role="img" aria-label="Evolucion de acciones">
      <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
