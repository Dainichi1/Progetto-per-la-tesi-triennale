// Vive solo in RAM. Nessun local storage.
const lastGameIdByHunt = new Map(); // key: huntId(number) -> treasureHuntGameId(number)

const safeNum = (v, d = null) => {
  if (
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim() === "")
  )
    return d;
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

export function setLastGameId(huntId, treasureHuntGameId) {
  const h = safeNum(huntId, NaN);
  const g = safeNum(treasureHuntGameId, NaN);
  if (!Number.isFinite(h) || h <= 0) return;
  if (!Number.isFinite(g) || g <= 0) return;
  lastGameIdByHunt.set(h, g);
  console.log("[GAMEID][SET]", { huntId: h, treasureHuntGameId: g });
}

export function getLastGameId(huntId) {
  const h = safeNum(huntId, NaN);
  if (!Number.isFinite(h) || h <= 0) return undefined;
  const g = safeNum(lastGameIdByHunt.get(h), NaN);
  const out = Number.isFinite(g) ? g : undefined;
  console.log("[GAMEID][GET]", { huntId: h, value: out });
  return out;
}

export function clearGameIds() {
  lastGameIdByHunt.clear();
  console.log("[GAMEID][CLEAR]");
}
