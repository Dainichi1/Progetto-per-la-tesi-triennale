// screens/Home/Hunts_details/MenuScreen.js
import React, {
  useLayoutEffect,
  useCallback,
  useState,
  useEffect,
  useMemo,
} from "react";
import { SafeAreaView, View, Text, Pressable, Image } from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../services/axiosInstance";
import { getErrorsForGame } from "../Game/ErrorScreen/errors.api";
import { setLastGameId } from "../Game/gameId.store";
import { getHintsForGame } from "../Game/hints.store";

import s from "./MenuScreen.styles";
import ExitOverlay from "./ExitOverlay";
import BottomSlider from "./BottomSlider";
import ItemModal from "./ItemModal";
import GradientButton from "../../../../components/GradientButton";

/* ================= LOG HELPERS ================= */
const MLOG = (...a) => console.log("[MENU]", ...a);
const MERR = (...a) => console.log("[MENU][ERR]", ...a);
const PLOG = (...a) => console.log("[MENU][PROG]", ...a); // progress/tappe
const DLOG = (...a) => console.log("[MENU][DATA]", ...a); // snapshot dati

const short = (obj, max = 300) => {
  try {
    const s = JSON.stringify(obj);
    return s.length > max ? s.slice(0, max) + "…(troncato)" : s;
  } catch {
    return String(obj);
  }
};

// SAFE number parser
const toNum = (v, d = null) => {
  if (
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim() === "")
  )
    return d;
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
const pickNum = (v, d = null) => toNum(v, d);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const isTruthy = (v) => v === true || v === 1 || v === "1" || v === "true";

/* ================= URL helpers ================= */
const origins = () => {
  const base = (axiosInstance?.defaults?.baseURL || "").replace(/\/+$/, "");
  let api = base;
  try {
    const u = new URL(base);
    api = `${u.protocol}//${u.host}`;
  } catch {}
  const root = api.replace("//api.", "//");
  return { api, root };
};
const toAbs = (p, preferRoot = true) => {
  if (!p) return null;
  if (/^https?:\/\//i.test(p)) return p;
  const { api, root } = origins();
  const clean = String(p).replace(/^\/+/, "");
  return `${preferRoot ? root : api}/${clean}`;
};

/* ===== Durata: ore+minuti ===== */
const deriveDurationHM = (playable, fallbackList = []) => {
  const h = pickNum(playable?.durationHours);
  const m = pickNum(playable?.durationMinutes);
  const fb = fallbackList.map((x) => pickNum(x)).find((n) => n != null);

  if (h != null && h > 0 && m != null && m >= 0) return { h, m };
  if (h != null && h > 0 && (m == null || m < 0)) return { h, m: 0 };
  if (m != null && m >= 0) return { h: null, m };
  if (fb != null) return { h: null, m: fb };
  return { h: null, m: null };
};
const formatDurationLabel = ({ h, m }) => {
  if (h != null && m != null) return `Durata ${h}h ${m}m`;
  if (h != null) return `Durata ${h}h`;
  if (m != null) return `Durata ${m} ${m === 1 ? "minuto" : "minuti"}`;
  return null;
};

/* ===== Progress helpers ===== */
const isEnigmaCompleted = (e) =>
  isTruthy(e?.completed) ||
  isTruthy(e?.isCompleted) ||
  isTruthy(e?.solved) ||
  isTruthy(e?.isSolved) ||
  ["completed", "solved", "done", "ok"].includes(
    String(e?.status || "").toLowerCase()
  );

const countStepsFromPlayable = (playable) => {
  const trials = Array.isArray(playable?.treasureTrials)
    ? playable.treasureTrials
    : [];
  const perTrial = trials.map((t, i) => ({
    trialIndex: i,
    enigmas: Array.isArray(t?.enigmas) ? t.enigmas.length : 0,
  }));
  PLOG("COUNT total steps per trial:", perTrial);
  return perTrial.reduce((acc, t) => acc + t.enigmas, 0);
};

const countCompletedFromPlayable = (playable) => {
  const trials = Array.isArray(playable?.treasureTrials)
    ? playable.treasureTrials
    : [];
  let total = 0;
  trials.forEach((t, ti) => {
    const enigmas = Array.isArray(t?.enigmas) ? t.enigmas : [];
    const flags = enigmas.map((e, ei) => ({
      ti,
      ei,
      id: e?.id,
      status: e?.status,
      completed:
        e?.completed ?? e?.isCompleted ?? e?.solved ?? e?.isSolved ?? false,
    }));
    PLOG("FLAGS trial", ti, flags);
    total += enigmas.filter(isEnigmaCompleted).length;
  });
  return total;
};

const isTrialCompleted = (trial) => {
  const enigmas = Array.isArray(trial?.enigmas) ? trial.enigmas : [];
  if (enigmas.length === 0) return false;
  return enigmas.every(isEnigmaCompleted);
};

/* ===== Progress fallback: AsyncStorage (come Diary/Hunt) ===== */
const countCompletedForHunt = async (huntId) => {
  if (!huntId) return 0;
  try {
    const prefix = `step_completed:${huntId}:`;
    const keys = await AsyncStorage.getAllKeys();
    const huntKeys = keys.filter((k) => k.startsWith(prefix));
    if (!huntKeys.length) return 0;
    const entries = await AsyncStorage.multiGet(huntKeys);
    const count = entries.reduce(
      (acc, [, v]) => (v === "1" ? acc + 1 : acc),
      0
    );
    PLOG("ASYNCSTORAGE keys:", huntKeys.length, "→ count:", count);
    return count;
  } catch (e) {
    PLOG("ASYNCSTORAGE read error:", e?.message || e);
    return 0;
  }
};

/**
 * Verifica locale: un trial è completato se tutti i suoi enigmi risultano
 * salvati in AsyncStorage come completati (step_completed:huntId:ti:ei === "1").
 */
const isTrialCompletedLocally = async (huntId, trialIndex, enigmasLen) => {
  if (!huntId || !(enigmasLen > 0)) return false;
  try {
    const keys = Array.from({ length: enigmasLen }).map(
      (_, ei) => `step_completed:${huntId}:${trialIndex}:${ei}`
    );
    const entries = await AsyncStorage.multiGet(keys);
    const allDone = entries.every(([, v]) => v === "1");
    PLOG("LOCAL TRIAL CHECK", { trialIndex, enigmasLen, allDone });
    return allDone;
  } catch (e) {
    PLOG("LOCAL TRIAL CHECK ERR", e?.message || e);
    return false;
  }
};

/* ====== Helper: sequenza enigma IDs + log ====== */
const flattenEnigmaIds = (playable) => {
  const trials = Array.isArray(playable?.treasureTrials)
    ? playable.treasureTrials
    : [];
  const seq = [];
  trials.forEach((t, ti) => {
    const enigmas = Array.isArray(t?.enigmas) ? t.enigmas : [];
    enigmas.forEach((e, ei) => {
      const id = toNum(e?.id, null);
      seq.push(id || null);
      PLOG("SEQ add", { ti, ei, id, raw: e?.id, status: e?.status });
    });
  });
  PLOG("SEQ FINAL:", seq);
  return seq.filter((x) => x != null);
};

const deriveCompletedSteps = ({ playable, gameStats, totalSteps }) => {
  const seq = flattenEnigmaIds(playable);
  const total = Math.max(
    0,
    Array.isArray(seq) && seq.length ? seq.length : Number(totalSteps) || 0
  );

  const nextId =
    pickNum(playable?.nextEnigmaId) ??
    pickNum(playable?.treasureHunt?.nextEnigmaId) ??
    pickNum(gameStats?.nextEnigmaId) ??
    null;

  const currentId =
    pickNum(playable?.currentEnigmaId) ??
    pickNum(playable?.treasureHunt?.currentEnigmaId) ??
    pickNum(gameStats?.currentEnigmaId) ??
    null;

  DLOG("POINTERS", {
    totalFromSeq: seq.length,
    total,
    nextId,
    currentId,
    hasSeq: seq.length > 0,
  });

  if (nextId && seq.length) {
    const i = seq.indexOf(nextId);
    PLOG("PTR next lookup:", { nextId, idx: i });
    if (i >= 0) return clamp(i, 0, total);
  }

  if (currentId && seq.length) {
    const i = seq.indexOf(currentId);
    PLOG("PTR current lookup:", { currentId, idx: i });
    if (i >= 0) return clamp(i, 0, total);
  }

  const flagBased = countCompletedFromPlayable(playable);
  if (flagBased > 0) {
    PLOG("FLAGS based completed:", flagBased);
    return clamp(flagBased, 0, total);
  }

  if (total > 0 && isTruthy(playable?.isFinished)) {
    PLOG("FINISHED flag true → completed = total", total);
    return total;
  }

  PLOG("No pointer, no flags, not finished → 0");
  return 0;
};

/* ===== API ===== */
async function apiGetPlayable(huntId) {
  const url = `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`;
  MLOG("API PLY ▶", url);
  const res = await axiosInstance.get(url);
  MLOG("API PLY ◀", res?.status);
  DLOG("PLAYABLE SNAPSHOT:", short(res?.data, 1200));
  return res?.data ?? null;
}
async function apiGetDetail({ playerId, huntId }) {
  const params = { PlayerId: playerId, TreasureHuntId: huntId };
  MLOG("API DTL ▶ /api/treasure-hunts/detail", params);
  const res = await axiosInstance.get(`/api/treasure-hunts/detail`, { params });
  MLOG("API DTL ◀", res?.status);
  DLOG("DETAIL SNAPSHOT:", short(res?.data, 800));
  return res?.data ?? null;
}
async function apiGetGameStats(treasureHuntGameId) {
  const tryEndpoints = [
    `/api/treasure-hunt-games/detail/${encodeURIComponent(treasureHuntGameId)}`,
    `/api/treasure-hunt-games/${encodeURIComponent(treasureHuntGameId)}`,
  ];
  for (const url of tryEndpoints) {
    try {
      MLOG("API GST ▶", url);
      const res = await axiosInstance.get(url, { validateStatus: () => true });
      MLOG("API GST ◀", res?.status);
      DLOG("STATS SNAPSHOT:", short(res?.data, 800));
      if (res?.status >= 200 && res?.status < 300 && res?.data) return res.data;
    } catch (e) {
      MERR("API GST ❌", url, e?.message || e);
    }
  }
  return null;
}

/* ================= Progress icons (1..8) ================= */
const PROGRESS_ICONS = [
  require("../../../../assets/icons/IconLevel1.png"),
  require("../../../../assets/icons/IconLevel2.png"),
  require("../../../../assets/icons/IconLevel3.png"),
  require("../../../../assets/icons/IconLevel4.png"),
  require("../../../../assets/icons/IconLevel5.png"),
  require("../../../../assets/icons/IconLevel6.png"),
  require("../../../../assets/icons/IconLevel7.png"),
  require("../../../../assets/icons/IconLevel8.png"),
];
const BINOCULARS_ICON = require("../../../../assets/images/start_binoculars.png");
const getProgressIconIndex = (completed, total) => {
  if (!total) return 1;
  if (completed >= total) return 8;
  const clamped = Math.max(0, Math.min(completed, total));
  const level1to7 = Math.ceil((clamped * 7) / total);
  return Math.max(1, Math.min(level1to7, 7));
};

/* ================= Component ================= */
export default function MenuScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [showExit, setShowExit] = useState(false);

  const {
    huntId,
    playerId,
    treasureHuntGameId: thgIdFromParams,
    title: titleParam = "",
    startingLocationName: startingLocParam = "",
    startingPositionLabel: startingPosParam = "",
    durationMinutes: durationParam = null,
    totalSteps: totalStepsParam,
    completedSteps: completedStepsParam,
    credits: creditsTotalParam,
    creditsRemaining: creditsRemainingParam,
    creditsUsed: creditsUsedParam,
    errorsUsed: errorsUsedFromNav,
  } = route.params ?? {};

  useEffect(() => {
    MLOG("NAV PARAMS ▶", {
      huntId,
      playerId,
      thgIdFromParams,
      totalStepsParam,
      completedStepsParam,
      creditsTotalParam,
      creditsRemainingParam,
      creditsUsedParam,
      errorsUsedFromNav,
    });
  }, [
    huntId,
    playerId,
    thgIdFromParams,
    totalStepsParam,
    completedStepsParam,
    creditsTotalParam,
    creditsRemainingParam,
    creditsUsedParam,
    errorsUsedFromNav,
  ]);

  /* ===== State ===== */
  const [playable, setPlayable] = useState(null);
  const [detail, setDetail] = useState(null);
  const [gameStats, setGameStats] = useState(null);
  const [chosenGameId, setChosenGameId] = useState(null);
  const [apiErr, setApiErr] = useState("");

  const [sliderItems, setSliderItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // coins sizing
  const [coinsRowW, setCoinsRowW] = useState(0);
  const COINS_MAX = 34;
  const COINS_MIN = 18;
  const COINS_HPAD = 24;

  /* ===== Slider builder (ASYNC) ===== */
  const buildSliderItems = useCallback(
    async (data) => {
      const trials = Array.isArray(data?.treasureTrials)
        ? data.treasureTrials
        : [];
      const items = [];

      for (let ti = 0; ti < trials.length; ti++) {
        const t = trials[ti];
        const di = t?.dropItem;
        if (!di) continue;

        const enigmasLen = Array.isArray(t?.enigmas) ? t.enigmas.length : 0;

        // stato da backend
        const claimedApi =
          isTruthy(di?.claimed) ||
          isTruthy(di?.isClaimed) ||
          isTruthy(t?.dropClaimed) ||
          isTruthy(t?.claimed);

        const trialCompletedRemote = isTrialCompleted(t);

        // stato locale (AsyncStorage)
        const trialCompletedLocal = await isTrialCompletedLocally(
          huntId,
          ti,
          enigmasLen
        );

        const unlocked = !!(
          claimedApi ||
          trialCompletedRemote ||
          trialCompletedLocal
        );

        const thumb = di.imageThumbPath ?? di.imagePath;
        const full = di.imagePath ?? di.imageThumbPath;

        items.push({
          id: di.id ?? `${t.id}-drop`,
          name: di.name ?? "",
          description: di.description ?? "",
          type: di.type ?? "Oggetto",
          imageThumbUrl: toAbs(thumb, true),
          imageUrl: toAbs(full, true),
          trialIndex: ti,
          unlocked,
        });

        PLOG("DROP ITEM", {
          trialIndex: ti,
          enigmasLen,
          claimedApi,
          trialCompletedRemote,
          trialCompletedLocal,
          unlocked,
        });
      }

      MLOG("SLIDER BUILD:", {
        trials: trials.length,
        itemsOut: items.length,
        unlockedCount: items.filter((x) => x?.unlocked).length,
      });

      setSliderItems(items.slice(0, 6));
    },
    [huntId]
  );

  /* ===== Load flow ===== */
  const loadAll = useCallback(async () => {
    if (!huntId) {
      MERR("LOAD ❌ nessun huntId");
      return;
    }
    MLOG("LOAD ▶ start", { huntId, playerId, thgIdFromParams });

    try {
      // playable
      const p = await apiGetPlayable(huntId);
      setPlayable(p ?? null);
      if (p) await buildSliderItems(p);

      // detail → per thg id
      let thgId = pickNum(thgIdFromParams, null);
      let d = null;
      if (!thgId && playerId) {
        d = await apiGetDetail({ playerId, huntId });
        setDetail(d ?? null);
        thgId =
          pickNum(d?.lastTreasureHuntGameId, null) ??
          pickNum(d?.treasureHuntGameId, null);
      }

      const candidates = [
        thgIdFromParams,
        thgId,
        d?.lastTreasureHuntGameId,
        d?.treasureHuntGameId,
        p?.lastTreasureHuntGameId,
        p?.treasureHuntGameId,
        p?.currentGameId,
        p?.treasureHunt?.currentGameId,
      ];
      const candidatesNum = candidates
        .map((x) => pickNum(x))
        .filter((x) => x && x > 0);
      const chosen = thgId || (candidatesNum.length ? candidatesNum[0] : null);
      MLOG("THG ID:", {
        fromParams: thgIdFromParams,
        fromDetail: d?.lastTreasureHuntGameId,
        fromPlayable: p?.lastTreasureHuntGameId || p?.treasureHuntGameId,
        candidatesNum,
        chosen,
      });

      if (chosen) {
        const g = await apiGetGameStats(chosen);
        setGameStats(g ?? null);
        setChosenGameId(chosen);
        setLastGameId(huntId, chosen);
        MLOG("THG ID ✓ memorizzato nello store", { huntId, chosen });
      } else {
        MERR("THG ID ❌ non trovato: stats skip");
        setGameStats(null);
      }

      setApiErr("");
      MLOG("LOAD ◀ fine OK");
    } catch (e) {
      const msg = e?.response?.status
        ? `${e.response.status} ${e.response.statusText || ""}`.trim()
        : e?.message || String(e);
      MERR("LOAD ❌", msg);
      setApiErr("Impossibile leggere i dettagli della caccia.");
      setPlayable(null);
      setDetail(null);
      setGameStats(null);
      setSliderItems([]);
    }
  }, [huntId, playerId, thgIdFromParams, buildSliderItems]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // ✅ FIX LOOP: al focus richiama solo loadAll (nessun recompute qui)
  useFocusEffect(
    useCallback(() => {
      MLOG("FOCUS ▶ refresh");
      loadAll();
      return () => {};
    }, [loadAll])
  );

  /* ===== Progress ===== */
  const totalStepsFromPlayable = useMemo(() => {
    const totalFromTrials = countStepsFromPlayable(playable);
    if (totalFromTrials > 0) {
      PLOG("TOTAL R0 (by trials)", totalFromTrials);
      return totalFromTrials;
    }
    const apiCredits = pickNum(playable?.credits);
    if (apiCredits && apiCredits > 0) {
      PLOG("TOTAL R1 (by playable.credits)", apiCredits);
      return apiCredits;
    }
    const stepsParam = pickNum(totalStepsParam);
    if (stepsParam && stepsParam > 0) {
      PLOG("TOTAL R2 (by param)", stepsParam);
      return stepsParam;
    }
    PLOG("TOTAL R3 (fallback 4)");
    return 4;
  }, [playable, totalStepsParam]);

  const [completed, setCompleted] = useState(0);
  const [totalSteps, setTotalSteps] = useState(totalStepsFromPlayable);

  useEffect(() => {
    setTotalSteps(totalStepsFromPlayable);
  }, [totalStepsFromPlayable]);

  const recomputeCompleted = useCallback(async () => {
    const total = Math.max(1, toNum(totalStepsFromPlayable, 4));
    MLOG("[PROG] RECOMPUTE ▶ start", {
      totalClamped: total,
      totalStepsFromPlayable,
    });

    const fromParam = pickNum(completedStepsParam, null);
    if (fromParam != null) MLOG("[PROG] SRC param", { fromParam });

    const direct =
      pickNum(playable?.completedSteps) ?? pickNum(playable?.stepsCompleted);
    if (direct != null) MLOG("[PROG] SRC playable.completedSteps", { direct });

    const calcFlags = countCompletedFromPlayable(playable);
    if (calcFlags >= 0) MLOG("[PROG] SRC flags enigmi", { calcFlags });

    const fromStore = await countCompletedForHunt(huntId);
    MLOG("[PROG] SRC AsyncStorage", { fromStore });

    const candidates = [
      toNum(fromParam, null),
      toNum(direct, null),
      toNum(calcFlags, null),
      toNum(fromStore, null),
    ].filter((v) => v != null);

    const best = candidates.length ? Math.max(...candidates) : 0;
    const v = clamp(best, 0, total);

    MLOG("[PROG] CHOSEN (max of sources)", {
      total,
      fromParam,
      direct,
      calcFlags,
      fromStore,
      chosen: v,
    });

    setCompleted(v);
  }, [playable, completedStepsParam, totalStepsFromPlayable, huntId]);

  useEffect(() => {
    PLOG("EFFECT ▶ recomputeCompleted() deps changed");
    recomputeCompleted();
  }, [recomputeCompleted]);

  /* ===== Header ===== */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: "Menù",
      headerTitleAlign: "center",
      headerBackTitleVisible: false,
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: { elevation: 0, shadowOpacity: 0, borderBottomWidth: 0 },
      headerLeft: () => (
        <Pressable
          onPress={() => navigation.goBack()}
          style={s.headerLeftBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Torna indietro"
        >
          <Image
            source={require("../../../../assets/icons/leftArrow.png")}
            style={s.headerLeftImg}
            resizeMode="contain"
          />
        </Pressable>
      ),
      headerLeftContainerStyle: { paddingLeft: 8 },
      headerRight: () => (
        <Pressable
          onPress={() => setShowExit(true)}
          style={s.headerRightBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Disconnessione"
        >
          <Image
            source={require("../../../../assets/icons/disconnessione.png")}
            style={s.headerRightImg}
            resizeMode="contain"
          />
        </Pressable>
      ),
      headerRightContainerStyle: { paddingRight: 8 },
    });
  }, [navigation]);

  /* ===== Testi top ===== */
  const displayTitle = (playable?.title ?? titleParam ?? "").trim();
  const startingLabel = (
    playable?.startingPositionLabel ??
    playable?.startingPosition?.label ??
    playable?.startingPositionName ??
    playable?.startingPosition?.name ??
    playable?.startingLocationName ??
    playable?.startingLocation?.name ??
    startingPosParam ??
    startingLocParam ??
    ""
  ).trim();

  /* ===== Durata ===== */
  const { h: durH, m: durM } = useMemo(
    () =>
      deriveDurationHM(playable, [
        playable?.durationMinutes,
        playable?.durationInMinutes,
        playable?.duration,
        durationParam,
      ]),
    [playable, durationParam]
  );
  const durationLabel = formatDurationLabel({ h: durH, m: durM });

  /* ===== Crediti ===== */
  const getTotalCredits = () => {
    const api = pickNum(playable?.credits);
    const fromParam = pickNum(creditsTotalParam);
    const tot =
      (api && api > 0 && api) ||
      (fromParam && fromParam > 0 && fromParam) ||
      (totalSteps && totalSteps > 0 && totalSteps) ||
      4;
    return tot;
  };
  const [creditsTotal, setCreditsTotal] = useState(getTotalCredits());
  const [creditsLeft, setCreditsLeft] = useState(getTotalCredits());

  useEffect(() => {
    const tot = getTotalCredits();
    if (tot !== creditsTotal) {
      MLOG("CREDITS total change:", { prev: creditsTotal, next: tot });
      setCreditsTotal(tot);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playable?.credits, creditsTotalParam, totalSteps]);

  const recomputeCredits = useCallback(() => {
    const total = getTotalCredits();

    const leftFromApi = pickNum(playable?.creditsRemaining);
    if (leftFromApi != null) {
      MLOG("CREDITS R1A (playable.creditsRemaining)", { total, leftFromApi });
      setCreditsLeft(clamp(leftFromApi, 0, total));
      return;
    }

    const usedFromApi = pickNum(playable?.creditsUsed);
    if (usedFromApi != null) {
      MLOG("CREDITS R1B (playable.creditsUsed)", { total, usedFromApi });
      setCreditsLeft(clamp(total - usedFromApi, 0, total));
      return;
    }

    const leftFromParam = pickNum(creditsRemainingParam);
    if (leftFromParam != null) {
      MLOG("CREDITS R2A (params.creditsRemaining)", { total, leftFromParam });
      setCreditsLeft(clamp(leftFromParam, 0, total));
      return;
    }
    const usedFromParam = pickNum(creditsUsedParam);
    if (usedFromParam != null) {
      MLOG("CREDITS R2B (params.creditsUsed)", { total, usedFromParam });
      setCreditsLeft(clamp(total - usedFromParam, 0, total));
      return;
    }

    const stats = gameStats ?? {};
    const errorsFromStats =
      pickNum(stats?.errorsUsed) ??
      pickNum(stats?.totalErrors) ??
      pickNum(stats?.errors_count) ??
      null;

    const hintsFromStore = getHintsForGame(chosenGameId);
    const hintsFromStats =
      pickNum(stats?.hintsUsed) ??
      pickNum(stats?.totalHints) ??
      pickNum(stats?.hints_count) ??
      null;
    const finalHints = hintsFromStore != null ? hintsFromStore : hintsFromStats;

    const navErrors = pickNum(errorsUsedFromNav, null);

    const storeErrors =
      errorsFromStats == null && navErrors == null
        ? pickNum(getErrorsForGame(chosenGameId), null)
        : null;

    const finalErrors =
      navErrors != null
        ? errorsFromStats != null
          ? Math.max(navErrors, errorsFromStats)
          : navErrors
        : errorsFromStats != null
        ? errorsFromStats
        : storeErrors;

    if (finalErrors != null || finalHints != null) {
      const used = (finalErrors || 0) + (finalHints || 0);
      MLOG("CREDITS R3 (stats/store)", {
        total,
        finalErrors,
        finalHints,
        used,
      });
      setCreditsLeft(clamp(total - used, 0, total));
      return;
    }

    MLOG("CREDITS R4 (fallback all available)", { total });
    setCreditsLeft(total);
  }, [
    playable?.creditsRemaining,
    playable?.creditsUsed,
    creditsRemainingParam,
    creditsUsedParam,
    gameStats,
    chosenGameId,
    errorsUsedFromNav,
    playable?.credits,
    creditsTotalParam,
    totalSteps,
  ]);

  useEffect(() => {
    recomputeCredits();
  }, [recomputeCredits]);

  useEffect(() => {
    MLOG("CREDITS state now:", { creditsTotal, creditsLeft });
  }, [creditsTotal, creditsLeft]);

  /* ===== icona progresso ===== */
  const progressIconSource = useMemo(() => {
    const idx = getProgressIconIndex(completed, totalSteps) - 1;
    return PROGRESS_ICONS[idx] ?? PROGRESS_ICONS[0];
  }, [completed, totalSteps]);

  const illustrationIconSource = useMemo(
    () => (completed > 0 ? progressIconSource : BINOCULARS_ICON),
    [completed, progressIconSource]
  );

  /* ===== Handlers ===== */
  const onPressDiary = useCallback(() => {
    navigation.navigate("DiaryScreen", { huntId });
  }, [navigation, huntId]);

  const onPressItem = useCallback((item) => {
    if (!item) return;
    setSelectedItem(item);
    setModalVisible(true);
  }, []);

  /* ===== UI ===== */
  return (
    <SafeAreaView style={s.safe}>
      {!!apiErr && (
        <Text style={[s.meta, { textAlign: "center", opacity: 0.7 }]}>
          {apiErr}
        </Text>
      )}

      {/* info top row */}
      <View style={s.row}>
        <View className="left" style={s.leftCol}>
          {!!displayTitle && (
            <Text style={s.title} numberOfLines={1} ellipsizeMode="tail">
              {displayTitle}
            </Text>
          )}
          {!!startingLabel && (
            <Text style={s.subtitle} numberOfLines={1} ellipsizeMode="tail">
              {startingLabel}
            </Text>
          )}
          {!!durationLabel && <Text style={s.meta}>{durationLabel}</Text>}
        </View>

        <GradientButton
          title="Diario"
          onPress={onPressDiary}
          style={s.diaryButton}
          rightIcon={require("../../../../assets/icons/diary.png")}
          textStyle={{ fontSize: 18 }}
          iconStyle={{ width: 24, height: 24 }}
        />
      </View>

      {/* illustrazione */}
      <View style={s.illustrationCenter}>
        <View style={s.illustrationCircle}>
          <Image
            source={illustrationIconSource}
            style={s.illustrationImg}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* progress */}
      <View style={s.progressWrap}>
        <Text style={s.progressCounter}>
          {completed}/{totalSteps}
        </Text>
        <Text style={s.progressLabel}>Tappe completate</Text>
      </View>

      {/* crediti */}
      <View style={s.creditsWrap}>
        <View style={s.creditsCardContainer}>
          <View
            className="coinsRow"
            style={[
              s.creditsCard,
              {
                height: Math.max(
                  COINS_MIN + 36,
                  Math.min(
                    COINS_MAX + 36,
                    coinsRowW > 0
                      ? Math.floor(
                          Math.max(0, coinsRowW - COINS_HPAD * 2) /
                            Math.max(1, toNum(creditsTotal, 4)) -
                            4
                        ) + 36
                      : COINS_MAX + 36
                  )
                ),
              },
            ]}
            onLayout={(e) => setCoinsRowW(e.nativeEvent.layout.width)}
          >
            <View style={[s.coinsRow, { paddingHorizontal: COINS_HPAD }]}>
              {(() => {
                const total = Math.max(1, toNum(creditsTotal, 4));
                const leftRaw = toNum(creditsLeft, null);
                const left =
                  leftRaw == null ? total : clamp(Number(leftRaw), 0, total);
                const used = clamp(total - left, 0, total);

                const avail = Math.max(0, coinsRowW - COINS_HPAD * 2);
                const sizeFromWidth =
                  avail > 0 ? Math.floor(avail / total) - 4 : COINS_MAX;
                const coinSize = Math.max(
                  COINS_MIN,
                  Math.min(COINS_MAX, sizeFromWidth)
                );

                return Array.from({ length: total }).map((_, i) => {
                  const idxFromRight = total - 1 - i;
                  const isFaded = idxFromRight < used;
                  const src = isFaded
                    ? require("../../../../assets/images/coinFade.png")
                    : require("../../../../assets/icons/moneta_arancione.png");
                  return (
                    <Image
                      key={i}
                      source={src}
                      style={{ width: coinSize, height: coinSize }}
                      resizeMode="contain"
                    />
                  );
                });
              })()}
            </View>
          </View>

          <View style={s.creditsPill}>
            <Text style={s.creditsPillText}>
              {toNum(creditsLeft, 0)}/{toNum(creditsTotal, 4)} Crediti
            </Text>
          </View>
        </View>
      </View>

      {/* slider */}
      <BottomSlider
        title="Oggetti Collezionati"
        initialOpen={false}
        items={sliderItems}
        onItemPress={onPressItem}
      />

      <ItemModal
        visible={modalVisible}
        item={selectedItem}
        onClose={() => setModalVisible(false)}
      />

      <ExitOverlay
        visible={showExit}
        onRequestClose={() => setShowExit(false)}
        onConfirm={() => {
          setShowExit(false);
          navigation.navigate("Main");
        }}
      />
    </SafeAreaView>
  );
}
