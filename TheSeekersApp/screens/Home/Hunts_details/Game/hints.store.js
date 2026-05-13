// screens/Home/Hunts_details/Game/hints.store.js
import AsyncStorage from "@react-native-async-storage/async-storage";

const _hints = new Map();

// totale hints usati (per game)
const KEY = (gameId) => `th:hints:${Number(gameId)}`;

// ✅ hint “acquistato/sbloccato” (per game + enigma)
const KEY_PURCHASED = (gameId, enigmaId) =>
  `th:hint_purchased:${Number(gameId)}:${Number(enigmaId)}`;

/** ───────────── Helpers ───────────── */
const toPosInt = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
};
const clamp0 = (v) => Math.max(0, Number(v) || 0);
const log = (...a) => console.log("[HINTS.STORE]", ...a);

/** ───────────── Sync API (compatibile col codice esistente) ───────────── */

/** Legge il totale hints usati per un gameId dalla RAM. Ritorna undefined se mai visto. */
export function getHintsForGame(gameId) {
  const id = toPosInt(gameId, 0);
  if (!id) return undefined;
  const n = Number(_hints.get(id));
  return Number.isFinite(n) ? n : undefined;
}

/** Setta il totale hints usati (assoluto) in RAM e persiste in background. */
export function setHintsForGame(gameId, total) {
  const id = toPosInt(gameId, 0);
  const t = clamp0(total);
  if (!id) return;
  _hints.set(id, t);
  // fire-and-forget persist
  AsyncStorage.setItem(KEY(id), String(t)).catch((e) =>
    log("persist error setItem", id, e?.message || e),
  );
}

/** Incrementa di 1 (RAM) e persiste in background. Ritorna il nuovo totale. */
export function bumpHintsForGame(gameId) {
  const id = toPosInt(gameId, 0);
  if (!id) return 0;
  const next = clamp0((getHintsForGame(id) ?? 0) + 1);
  setHintsForGame(id, next); // già persiste
  return next;
}

// ✅ Resetta (RAM) e storage per un gameId.
export function clearHintsForGame(gameId) {
  const id = toPosInt(gameId, 0);
  if (!id) return;
  _hints.delete(id);

  // totale
  AsyncStorage.removeItem(KEY(id)).catch((e) =>
    log("persist error removeItem", id, e?.message || e),
  );

  // ✅ purchased per-enigma (fire-and-forget)
  clearPurchasedHintsForGame(id).catch(() => {});
}

/** Svuota tutto (RAM + storage). */
export async function clearAllHints() {
  _hints.clear();
  try {
    const keys = await AsyncStorage.getAllKeys();
    const toDelete = keys.filter(
      (k) => k.startsWith("th:hints:") || k.startsWith("th:hint_purchased:"),
    );
    if (toDelete.length) await AsyncStorage.multiRemove(toDelete);
  } catch (e) {
    log("persist error clearAll", e?.message || e);
  }
}

/** ───────────── Async API (idratazione/persistenza) ───────────── */

/** Carica da AsyncStorage in RAM (se non presente). Ritorna il totale o 0 se assente. */
export async function getHintsForGameAsync(gameId) {
  const id = toPosInt(gameId, 0);
  if (!id) return 0;

  const cached = getHintsForGame(id);
  if (cached !== undefined) return cached;

  try {
    const raw = await AsyncStorage.getItem(KEY(id));
    const stored = clamp0(raw);
    if (Number.isFinite(stored)) {
      _hints.set(id, stored);
      return stored;
    }
  } catch (e) {
    log("read error getItem", id, e?.message || e);
  }
  return 0;
}

/**
 * Idra dal server (valore assoluto) e riconcilia con locale:
 * tiene il massimo tra server e locale per evitare regressi.
 * Ritorna il valore finale memorizzato.
 */
export async function hydrateHintsFromServer(gameId, serverTotal) {
  const id = toPosInt(gameId, 0);
  if (!id) return 0;

  const local = getHintsForGame(id) ?? (await getHintsForGameAsync(id)) ?? 0;
  const srv = clamp0(serverTotal);
  const final = Math.max(local, srv);

  setHintsForGame(id, final); // aggiorna RAM + storage (async)
  log("hydrate", { id, local, server: srv, final });
  return final;
}

/**
 * Precarica più gameId (utile on app boot o login):
 * legge i valori salvati per popolare la RAM.
 */
export async function preloadHintsForGames(gameIds = []) {
  const ids = (Array.isArray(gameIds) ? gameIds : [])
    .map((g) => toPosInt(g, 0))
    .filter(Boolean);
  if (!ids.length) return;

  try {
    const keys = ids.map(KEY);
    const entries = await AsyncStorage.multiGet(keys);
    entries.forEach(([k, v]) => {
      const id = toPosInt(k?.split(":")?.[2], 0);
      if (id) _hints.set(id, clamp0(v));
    });
    log("preload", { ids, loaded: entries.length });
  } catch (e) {
    log("preload error", e?.message || e);
  }
}

/** ───────────── Purchased per-enigma (per partita) ───────────── */

/** True se l'aiuto per quell'enigma è già stato acquistato in QUELLA sessione di gioco. */
export async function isHintPurchased(gameId, enigmaId) {
  const gid = toPosInt(gameId, 0);
  const eid = toPosInt(enigmaId, 0);
  if (!gid || !eid) return false;
  try {
    const v = await AsyncStorage.getItem(KEY_PURCHASED(gid, eid));
    return v === "1";
  } catch {
    return false;
  }
}

/** Marca l'aiuto acquistato/non acquistato per quell'enigma nella sessione corrente. */
export async function setHintPurchased(gameId, enigmaId, purchased = true) {
  const gid = toPosInt(gameId, 0);
  const eid = toPosInt(enigmaId, 0);
  if (!gid || !eid) return;
  try {
    if (purchased) await AsyncStorage.setItem(KEY_PURCHASED(gid, eid), "1");
    else await AsyncStorage.removeItem(KEY_PURCHASED(gid, eid));
  } catch (e) {
    log("persist error purchased", { gid, eid }, e?.message || e);
  }
}

/** Pulisce TUTTI i purchased hints per una sessione di gioco (utile a fine caccia/reset). */
export async function clearPurchasedHintsForGame(gameId) {
  const gid = toPosInt(gameId, 0);
  if (!gid) return;
  try {
    const keys = await AsyncStorage.getAllKeys();
    const prefix = `th:hint_purchased:${gid}:`;
    const toDelete = keys.filter((k) => k.startsWith(prefix));
    if (toDelete.length) await AsyncStorage.multiRemove(toDelete);
  } catch (e) {
    log("persist error clearPurchasedHintsForGame", gid, e?.message || e);
  }
}
