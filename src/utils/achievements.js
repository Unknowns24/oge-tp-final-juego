export function hasAchievement(player, categoryId) {
  return player.achievements.includes(categoryId);
}

export function addAchievement(player, categoryId) {
  if (hasAchievement(player, categoryId)) return player;
  return { ...player, achievements: [...player.achievements, categoryId] };
}

export function removeAchievement(player, categoryId) {
  return {
    ...player,
    achievements: player.achievements.filter((id) => id !== categoryId),
  };
}

export function transferAchievement(players, fromPlayerId, toPlayerId, categoryId) {
  return players.map((player) => {
    if (player.id === fromPlayerId) return removeAchievement(player, categoryId);
    if (player.id === toPlayerId) return addAchievement(player, categoryId);
    return player;
  });
}

export function getEligibleRivals(players, currentPlayer, categoryId) {
  return players.filter(
    (player) =>
      player.id !== currentPlayer.id &&
      player.position === currentPlayer.position &&
      hasAchievement(player, categoryId),
  );
}
