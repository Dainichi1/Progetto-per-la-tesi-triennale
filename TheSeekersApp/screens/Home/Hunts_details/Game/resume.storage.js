// screens/Home/Hunts_details/Game/resume.storage.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../services/axiosInstance";

/* ============================== LOG ============================== */
const RLOG = (...a) => console.log("[RESUME]", ...a);
const RERR = (...a) => console.log("[RESUME][ERR]", ...a);

/* ============================== Keys ============================= */
const GAME_ID_KEY = (huntId) => `th_game_id:${String(huntId ?? "")}`;
const LAST_POS_KEY = (huntId) => `th_last_pos:${String(huntId ?? "")}`;

/** Flag “fine caccia in sospeso” (reset rimandato fino a fine flusso). */
const END_PENDING_KEY = (huntId) => `hunt_end_pending:${String(huntId ?? "")}`;
/** Alias legacy (retro-compat). */
const COMPLETED_KEY_LEGACY = (huntId) => `th_completed:${String(huntId ?? "")}`;

/* ============================== Utils ============================ */
const toIndex = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
const safeNum = (v, d = null) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
const isValidPos = (pos) =>
  !!pos &&
  typeof pos === "object" &&
  Number.isFinite(pos.trialIndex) &&
  Number.isFinite(pos.enigmaIndex) &&
  pos.trialIndex >= 0 &&
  pos.enigmaIndex >= 0;

/* ==================== gameId (persistenza semplice) ============== */
export async function saveGameId(huntId, gameId) {
  if (!huntId || gameId == null) return;
  try {
    await AsyncStorage.setItem(GAME_ID_KEY(huntId), String(gameId));
    RLOG("GAMEID ▶ saved", { huntId, gameId });
  } catch {}
}
export async function readGameId(huntId) {
  if (!huntId) return null;
  try {
    const v = await AsyncStorage.getItem(GAME_ID_KEY(huntId));
    const out = v || null;
    RLOG("GAMEID ◀ read", { huntId, value: out });
    return out;
  } catch {
    return null;
  }
}
export async function clearGameId(huntId) {
  if (!huntId) return;
  try {
    await AsyncStorage.removeItem(GAME_ID_KEY(huntId));
    RLOG("GAMEID ✗ cleared", { huntId });
  } catch {}
}

/* ====================== Ultima posizione LOCALE =================== */
export async function saveLastPosition(huntId, trialIndex, enigmaIndex) {
  if (!huntId) return;
  const payload = {
    trialIndex: toIndex(trialIndex, 0),
    enigmaIndex: toIndex(enigmaIndex, 0),
  };
  try {
    await AsyncStorage.setItem(LAST_POS_KEY(huntId), JSON.stringify(payload));
    RLOG("POS ▶ saved", { huntId, ...payload });
  } catch {}
}
export async function readLastPosition(huntId) {
  if (!huntId) return null;
  try {
    const s = await AsyncStorage.getItem(LAST_POS_KEY(huntId));
    if (!s) return null;
    const v = JSON.parse(s);
    const pos = {
      trialIndex: toIndex(v?.trialIndex, 0),
      enigmaIndex: toIndex(v?.enigmaIndex, 0),
    };
    const out = isValidPos(pos) ? pos : null;
    RLOG("POS ◀ read", { huntId, value: out });
    return out;
  } catch {
    return null;
  }
}
export async function clearLastPosition(huntId) {
  if (!huntId) return;
  try {
    await AsyncStorage.removeItem(LAST_POS_KEY(huntId));
    RLOG("POS ✗ cleared", { huntId });
  } catch {}
}

/* ========== Flag “fine caccia in sospeso” (chiusura differita) ==== */
export async function markHuntEndPending(huntId) {
  if (!huntId) return;
  try {
    await AsyncStorage.setItem(END_PENDING_KEY(huntId), "1");
    await AsyncStorage.removeItem(COMPLETED_KEY_LEGACY(huntId)); // pulizia legacy
    RLOG("END ▶ pending set", { huntId });
  } catch {}
}
export async function clearHuntEndPending(huntId) {
  if (!huntId) return;
  try {
    await AsyncStorage.removeItem(END_PENDING_KEY(huntId));
    await AsyncStorage.removeItem(COMPLETED_KEY_LEGACY(huntId));
    RLOG("END ✗ pending cleared", { huntId });
  } catch {}
}
export async function isHuntEndPending(huntId) {
  if (!huntId) return false;
  try {
    const v = await AsyncStorage.getItem(END_PENDING_KEY(huntId));
    if (v === "1") return true;
    const legacy = await AsyncStorage.getItem(COMPLETED_KEY_LEGACY(huntId));
    return legacy === "1";
  } catch {
    return false;
  }
}
/** Consuma il flag pending (opzionale clean immediato). */
export async function consumeHuntEndIfPending(
  huntId,
  { clearNow = true } = {},
) {
  if (!huntId) return false;
  try {
    const pending = await isHuntEndPending(huntId);
    if (!pending) return false;
    if (clearNow) await clearHuntEndPending(huntId);
    RLOG("END ◀ consumed", { huntId, cleared: clearNow });
    return true;
  } catch {
    return false;
  }
}

/* ============== Reset locale completo per una caccia ============= */
export async function resetLocalProgressForHunt(huntId) {
  if (!huntId) return;

  // 0) prova a leggere il gameId corrente (serve per pulire chiavi per-partita)
  let gameId = null;
  try {
    const fromStore = await AsyncStorage.getItem(GAME_ID_KEY(huntId));
    const n = Number(fromStore);
    gameId = Number.isFinite(n) && n > 0 ? n : null;
  } catch {}

  try {
    const all = await AsyncStorage.getAllKeys();

    // chiavi “per hunt”
    const huntPrefixes = [
      `step_completed:${huntId}:`,
      `drop_claimed:${huntId}:`,
      `inventory_collected:${huntId}`,
      `help_unlocked:${huntId}:`, // ✅ ora scoped
    ];

    // ✅ nuove chiavi hints (per gameId)
    const perGamePrefixes = [];
    if (gameId) {
      perGamePrefixes.push(`th:hints:${gameId}`); // totale hints per partita
      perGamePrefixes.push(`th:hint_purchased:${gameId}:`); // purchase per enigma
    } else {
      // ✅ fallback robusto: evita "già acquistato" anche se gameId non è leggibile
      perGamePrefixes.push("th:hints:");
      perGamePrefixes.push("th:hint_purchased:");
    }

    const toRemove = all.filter((k) => {
      if (huntPrefixes.some((p) => k.startsWith(p))) return true;
      if (perGamePrefixes.some((p) => k.startsWith(p))) return true;
      return false;
    });

    if (toRemove.length) await AsyncStorage.multiRemove(toRemove);
    RLOG("RESET ▶ multiRemove", { huntId, gameId, count: toRemove.length });
  } catch (e) {
    RERR("RESET multiRemove err:", e?.message || e);
  }

  await clearLastPosition(huntId);
  await clearGameId(huntId);
  await clearHuntEndPending(huntId);

  RLOG("RESET ✓ done", { huntId, gameId });
}

/* ================== Mapping posizioni sul playable ================ */
export function idsToIndices(playable, trialId, enigmaId) {
  const trials = Array.isArray(playable?.treasureTrials)
    ? playable.treasureTrials
    : [];

  let trialIndex = trials.findIndex((t) => String(t?.id) === String(trialId));
  if (trialIndex < 0) trialIndex = 0;

  const enigmas = Array.isArray(trials[trialIndex]?.enigmas)
    ? trials[trialIndex].enigmas
    : [];

  let enigmaIndex = enigmas.findIndex(
    (e) => String(e?.id) === String(enigmaId),
  );
  if (enigmaIndex < 0) enigmaIndex = 0;

  return { trialIndex, enigmaIndex };
}

export function getNextPosition(playable, trialIndex, enigmaIndex) {
  const trials = Array.isArray(playable?.treasureTrials)
    ? playable.treasureTrials
    : [];
  const t = toIndex(trialIndex, 0);
  const e = toIndex(enigmaIndex, 0);

  const curTrial = trials[t];
  const enigmasLen = Array.isArray(curTrial?.enigmas)
    ? curTrial.enigmas.length
    : 0;

  let nextTrial = t;
  let nextEnigma = e + 1;

  if (nextEnigma >= enigmasLen) {
    nextTrial = t + 1;
    nextEnigma = 0;
  }

  if (trials?.[nextTrial]?.enigmas?.[nextEnigma]) {
    return { trialIndex: nextTrial, enigmaIndex: nextEnigma };
  }
  return null; // fine gioco
}

export async function saveNextPositionIfAny(
  huntId,
  playable,
  trialIndex,
  enigmaIndex,
) {
  const nxt = getNextPosition(playable, trialIndex, enigmaIndex);
  if (nxt) {
    await saveLastPosition(huntId, nxt.trialIndex, nxt.enigmaIndex);
    return true;
  }
  return false;
}

/* ======================= API helpers ============================= */
/** Chiede a /treasure-hunts/detail l’ultimo gameId e lo status. */
async function fetchLastGameInfo(huntId, playerId) {
  try {
    if (!huntId || !playerId) return { gameId: null, status: null };
    const params = { PlayerId: playerId, TreasureHuntId: huntId };
    const { data } = await axiosInstance.get("/api/treasure-hunts/detail", {
      params,
      validateStatus: () => true,
    });
    const gameId =
      safeNum(
        data?.lastTreasureHuntGameId ??
          data?.lastGameId ??
          data?.lastTreasureHuntGameID,
        null,
      ) ?? null;
    const status =
      data?.lastTreasureHuntGameStatus ?? data?.lastGameStatus ?? null;

    RLOG("DETAIL ◀ lastGameInfo", { huntId, playerId, gameId, status });
    return { gameId, status };
  } catch (e) {
    RERR("DETAIL err:", e?.message || e);
    return { gameId: null, status: null };
  }
}

/* ======================= Resume da API =========================== */
/**
 * Prova a riprendere:
 *  - se playerId è fornito, usa /detail per un gameId affidabile;
 *  - altrimenti usa il gameId salvato in AsyncStorage;
 *  - poi chiama /treasure-hunt-games/resume/{id}
 *  - opzionalmente mappa su indici passando `playable`.
 *
 * @returns Promise<{
 *   treasureHuntGameId:number|null,
 *   status?:string|null,
 *   totalHintUsed:number,
 *   totalErrors:number,
 *   currentTrialId:number|null,
 *   currentEnigmaId:number|null,
 *   currentEnigmaHintUsed:boolean,
 *   trialIndex?:number,
 *   enigmaIndex?:number
 * } | null>
 */
export async function tryResumeWithApi(huntId, playerId, playable = null) {
  if (!huntId) return null;

  // 1) prova a ottenere un gameId affidabile da /detail (se playerId è noto)
  let gameId = null;
  let status = null;

  if (playerId) {
    const last = await fetchLastGameInfo(huntId, playerId);
    gameId = last.gameId || null;
    status = last.status || null;
  }

  // 2) fallback: storage locale
  if (!gameId) {
    const fromStore = await readGameId(huntId);
    if (fromStore) gameId = safeNum(fromStore, null);
  }
  if (!gameId) {
    RLOG("RESUME ✗ no gameId");
    return null;
  }

  // assicurati di salvarlo per usi futuri
  await saveGameId(huntId, gameId);

  // 3) chiama /resume/{id}
  try {
    const { data } = await axiosInstance.get(
      `/api/treasure-hunt-games/resume/${encodeURIComponent(gameId)}`,
      { validateStatus: () => true },
    );
    if (!data) return null;

    const payload = {
      treasureHuntGameId: safeNum(gameId, null),
      status,
      totalHintUsed: safeNum(data?.totalHintUsed, 0),
      totalErrors: safeNum(data?.totalErrors, 0),
      currentTrialId: safeNum(
        data?.currentTrialId ?? data?.trialId ?? data?.nextTrialId,
        null,
      ),
      currentEnigmaId: safeNum(
        data?.currentEnigmaId ?? data?.enigmaId ?? data?.nextEnigmaId,
        null,
      ),
      currentEnigmaHintUsed:
        typeof data?.currentEnigmaHintUsed === "boolean"
          ? data.currentEnigmaHintUsed
          : !!data?.currentEnigmaHintUsed,
    };

    if (
      playable &&
      (payload.currentTrialId != null || payload.currentEnigmaId != null)
    ) {
      const { trialIndex, enigmaIndex } = idsToIndices(
        playable,
        payload.currentTrialId,
        payload.currentEnigmaId,
      );
      payload.trialIndex = trialIndex;
      payload.enigmaIndex = enigmaIndex;
    }

    RLOG("RESUME ◀ payload", payload);
    return payload;
  } catch (e) {
    RERR("RESUME err:", e?.message || e);
    return null;
  }
}

/** Ritorna true se la /resume ha abbastanza info per riprendere. */
export async function canResume(huntId, playerId) {
  const r = await tryResumeWithApi(huntId, playerId);
  return Boolean(r?.currentTrialId && r?.currentEnigmaId);
}

/* ========== Strategia unica: dove ripartire (indici) ============= */
/**
 * 1) se esiste POSIZIONE LOCALE → prioritaria (salvata alla fine di ogni step)
 * 2) altrimenti prova con la RESUME API (mappata su indici tramite playable)
 * 3) altrimenti null (nessun resume disponibile)
 */
export async function resolveResumeTarget(huntId, playerId, playable) {
  const local = await readLastPosition(huntId);
  if (isValidPos(local)) {
    RLOG("TARGET ◀ local", local);
    return local;
  }

  const fromApi = await tryResumeWithApi(huntId, playerId, playable);
  if (
    Number.isFinite(fromApi?.trialIndex) &&
    Number.isFinite(fromApi?.enigmaIndex)
  ) {
    const out = {
      trialIndex: fromApi.trialIndex,
      enigmaIndex: fromApi.enigmaIndex,
    };
    RLOG("TARGET ◀ api→indices", out);
    return out;
  }

  RLOG("TARGET ✗ none");
  return null;
}
