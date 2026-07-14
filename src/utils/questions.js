export function getDecisionForCategory(decisions, categoryId, usedIds = []) {
  const pool = decisions.filter((decision) => decision.categoryId === categoryId);
  const fresh = pool.filter((decision) => !usedIds.includes(decision.id));
  const source = fresh.length > 0 ? fresh : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export function getCorrectOption(decision) {
  return decision.options.find((option) => option.isCorrect);
}
