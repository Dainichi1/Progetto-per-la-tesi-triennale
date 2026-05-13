completed.store.js; // completed.store.js — in-memory only (reset ad ogni boot app)
const _completedByHunt = new Map(); // huntId -> Set<enigmaId>

export function addCompletedEnigma(huntId, enigmaId) {
  if (!huntId || !enigmaId) return;
  if (!_completedByHunt.has(huntId)) _completedByHunt.set(huntId, new Set());
  _completedByHunt.get(huntId).add(Number(enigmaId));
}

export function getCompletedCount(huntId) {
  const s = _completedByHunt.get(huntId);
  return s ? s.size : 0;
}

export function hasCompleted(huntId, enigmaId) {
  return !!_completedByHunt.get(huntId)?.has(Number(enigmaId));
}

export function clearCompletedForHunt(huntId) {
  _completedByHunt.delete(huntId);
}
