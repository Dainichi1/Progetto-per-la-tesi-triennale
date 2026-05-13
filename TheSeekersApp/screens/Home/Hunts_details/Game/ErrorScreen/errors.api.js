// screens/Home/Hunts_details/Game/ErrorScreen/errors.api.js
import { useRef, useCallback, useEffect } from "react";
import axiosInstance from "../../../../../services/axiosInstance"; // 5 livelli su

const ALOG = (...a) => console.log("[ERRORS.API]", ...a);
const AERR = (...a) => console.log("[ERRORS.API][ERR]", ...a);

/* ===== store in-memory per sessione app ===== */
const gameErrorsStore = new Map(); // key: gameId (number) -> totalErrors (number)
const toNum = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

/** PATCH assoluto verso backend (best-effort) */
export async function apiUpdateErrorsAbsolute({
  treasureHuntGameId,
  totalErrors,
}) {
  const id = toNum(treasureHuntGameId, NaN);
  const next = Math.max(0, toNum(totalErrors, 0));

  if (!Number.isFinite(id) || id <= 0) {
    AERR("ID non valido, skip PATCH", { treasureHuntGameId });
    return next; // fallback: restituisco il valore richiesto
  }

  const body = { treasureHuntGameId: id, totalErrors: next };
  ALOG("PATCH /api/treasure-hunt-games/update-errors", body);

  try {
    const res = await axiosInstance.patch(
      "/api/treasure-hunt-games/update-errors",
      body,
      {
        validateStatus: () => true,
      }
    );
    ALOG("PATCH result:", res?.status, res?.data);

    const serverTotal = toNum(
      res?.data?.totalErrors ??
        res?.data?.errorsUsed ??
        res?.data?.errors_count,
      NaN
    );
    return Number.isFinite(serverTotal) ? serverTotal : next;
  } catch (e) {
    AERR("PATCH failed:", e?.message || e);
    return next; // fallback ottimistico
  }
}

/**
 * Hook con contatore errori "sticky" per gameId.
 * - `initial` (opzionale): primo valore noto (es. passato dalla route) usato alla prima attivazione
 * - `bump()` → incrementa ottimisticamente, chiama PATCH assoluto e restituisce il totale confermato
 */
export function useGameErrorsCounter(treasureHuntGameId, { initial } = {}) {
  const id = toNum(treasureHuntGameId, NaN);
  const currentRef = useRef(0);

  // inizializzazione/sincronizzazione con store in-memory + initial
  useEffect(() => {
    const start =
      Number.isFinite(id) && gameErrorsStore.has(id)
        ? gameErrorsStore.get(id)
        : 0;
    const merged = Math.max(start, toNum(initial, 0)); // usa il maggiore tra store e initial
    currentRef.current = merged;
    if (Number.isFinite(id)) gameErrorsStore.set(id, merged);
    ALOG("init counter", { id, initial, store: start, merged });
  }, [id, initial]);

  const bump = useCallback(async () => {
    const prev = Math.max(0, toNum(currentRef.current, 0));
    const next = prev + 1;

    // ottimistico locale + store
    currentRef.current = next;
    if (Number.isFinite(id)) gameErrorsStore.set(id, next);

    const confirmed = await apiUpdateErrorsAbsolute({
      treasureHuntGameId: id,
      totalErrors: next,
    });

    const final = Math.max(0, toNum(confirmed, next));
    currentRef.current = final;
    if (Number.isFinite(id)) gameErrorsStore.set(id, final);

    ALOG("bump() → prev:", prev, "next:", next, "confirmed:", final);
    return final;
  }, [id]);

  return { bump };
}

// helper di sola lettura per schermate passive (come il Menù)
export function getErrorsForGame(treasureHuntGameId) {
  const id = toNum(treasureHuntGameId, NaN);
  if (!Number.isFinite(id)) return undefined;
  const n = toNum(gameErrorsStore.get(id), NaN);
  return Number.isFinite(n) ? n : undefined;
}
