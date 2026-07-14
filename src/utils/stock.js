export function calculateStockValue(currentValue, impact) {
  const next = currentValue * (1 + impact / 100);
  return Math.max(1, Number(next.toFixed(2)));
}

export function appendStockHistory(player, impact) {
  const nextValue = calculateStockValue(player.stockValue, impact);
  return {
    ...player,
    stockValue: nextValue,
    stockHistory: [...player.stockHistory, nextValue],
  };
}
