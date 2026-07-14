export const BOARD_SIZE = 40;

export function moveCircular(position, steps, boardSize = BOARD_SIZE) {
  if (position === 0) {
    return ((steps - 1) % boardSize) + 1;
  }
  return ((position - 1 + steps) % boardSize) + 1;
}

export function buildBoard(categories) {
  const starNumbers = categories.map((_, index) =>
    Math.min(BOARD_SIZE, 5 + index * Math.floor(BOARD_SIZE / categories.length)),
  );

  return Array.from({ length: BOARD_SIZE }, (_, index) => {
    const category = categories[index % categories.length];
    const number = index + 1;
    return {
      number,
      categoryId: category.id,
      isStar: starNumbers.includes(number),
    };
  });
}

export function getTile(board, position) {
  return board.find((tile) => tile.number === position);
}

export function detectWinner(player, categories) {
  return categories.every((category) => player.achievements.includes(category.id));
}

export function getPlayersAtPosition(players, position, exceptPlayerId = null) {
  return players.filter(
    (player) => player.position === position && player.id !== exceptPlayerId,
  );
}

export function rollDie() {
  return Math.floor(Math.random() * 6) + 1;
}

export function findTiedGroups(entries) {
  const byRoll = entries.reduce((acc, entry) => {
    acc[entry.roll] = acc[entry.roll] || [];
    acc[entry.roll].push(entry.playerId);
    return acc;
  }, {});

  return Object.values(byRoll).filter((group) => group.length > 1);
}

export function orderPlayersByRoll(players, finalRolls) {
  return [...players].sort((a, b) => {
    const diff = finalRolls[b.id] - finalRolls[a.id];
    return diff || a.name.localeCompare(b.name);
  });
}
