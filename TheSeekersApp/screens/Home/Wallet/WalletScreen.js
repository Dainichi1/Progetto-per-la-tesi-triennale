// WalletScreen.js
import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  Pressable,
  DeviceEventEmitter,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import styles from "./WalletScreen.style";
import Footer from "../Play/Footer";
import { FOOTER_BAR_H } from "../Play/Footer.styles";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decodeJWT } from "../../../utils/decodeJWT";
import axiosInstance from "../../../services/axiosInstance";
import { useAuth } from "../../../App";

/* ------------ LOG ------------ */
const L = (...a) => console.log("[HISTORY][LIST]", ...a);

/* ------------ utils ------------ */
const isBlankDate = (v) => {
  if (v == null) return true;
  const s = String(v).trim().toLowerCase();
  return (
    s === "" ||
    s === "0001-01-01t00:00:00" ||
    s === "0001-01-01t00:00:00z" ||
    s === "0001-01-01 00:00:00"
  );
};

// --- prezzo: formattazione difensiva in euro ---
const pickPrice = (p) =>
  Number(
    p?.price ?? p?.amount ?? p?.total ?? p?.totalPrice ?? p?.creditCost ?? 0
  );

const formatEuroParts = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return { int: "0", dec: "00" };
  const s = (Math.round(n * 100) / 100).toFixed(2); // 2 decimali
  const [i, d] = s.split(".");
  return { int: i, dec: d || "00" };
};

const parseMaybeDate = (val) => {
  if (val == null || isBlankDate(val)) return null;
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val;
  if (typeof val === "number") {
    const ms = val < 1e12 ? val * 1000 : val; // sec → ms
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }
  const s = String(val).trim();
  if (!s) return null;
  const m = s.match(/^\/Date\((\d+)\)\/$/);
  if (m) {
    const d = new Date(Number(m[1]));
    return isNaN(d.getTime()) ? null : d;
  }
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    const ms = n < 1e12 ? n * 1000 : n;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

const formatDate = (val) => {
  const d = parseMaybeDate(val);
  if (!d) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const pickDate = (obj, aliases) => {
  for (const k of aliases) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && !isBlankDate(v)) return v;
  }
  return undefined;
};

const MEDIA_HOST = "https://hub.theseekers.it";
const toAbsoluteUri = (p) => {
  if (!p) return null;
  const s = String(p).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/GamesMedia/")) return `${MEDIA_HOST}${s}`;
  return s.startsWith("/") ? `${MEDIA_HOST}${s}` : `${MEDIA_HOST}/${s}`;
};

const resolveGameImage = (g) => {
  const candidate =
    g?.treasureHuntImageThumbPath ||
    g?.treasureHuntImagePath ||
    g?.treasureHunt?.imageThumbPath ||
    g?.treasureHunt?.imagePath;

  const abs = toAbsoluteUri(candidate);
  if (abs) return { uri: encodeURI(abs) };

  const id = g?.treasureHuntId ?? g?.treasureHunt?.id ?? g?.id;
  if (id)
    return {
      uri: `${MEDIA_HOST}/GamesMedia/TreasureHunts/${id}/primary-image-thumb.png`,
    };
  return require("../../../assets/images/castle-arrow.png");
};

/* ------------ Local progress / keys ------------ */
const LOCAL_POS_PATTERNS = [
  /(.*:)?HUNT[_-]?LAST[_-]?POS:\d+$/i,
  /(.*:)?resume:\d+$/i,
  /(.*:)?hunt:lastpos:\d+$/i,
  /(.*:)?HUNT[_-]?PROGRESS:\d+$/i,
  /(.*:)?HUNT[_-]?STATE:\d+$/i,
  /(.*:)?TH:RESUME:\d+$/i,
];

// JSON che sembra un progresso
const looksLikeProgressValue = (raw) => {
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object") return false;
    if (Number.isFinite(v.enigmaIndex) || Number.isFinite(v.trialIndex))
      return true;
    if (v?.lastStep || v?.step || v?.progress) return true;
  } catch {}
  return false;
};

const extractHuntIdFromKey = (key) => {
  if (!key) return null;
  const m = String(key).match(/(\d+)(?!.*\d)/);
  return m ? Number(m[1]) : null;
};

const STARTED_AT_KEY = (id) => `HUNT_STARTED_AT:${id}`;
const STATS_KEY = (id) => `HUNT_STATS:${id}`; // { totalErrors, totalHintUsed }
const GAME_ERRORS_KEY = (gameId) => `errors_used:${gameId}`;

/* ------------ COMPONENT ------------ */
export default function WalletScreen() {
  const navigation = useNavigation();
  const { userId } = useAuth();
  const insets = useSafeAreaInsets();

  const [nickname, setNickname] = useState("Nickname");

  const [credits, setCredits] = useState(0);
  const [loadingCredits, setLoadingCredits] = useState(false);

  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);

  const [purchases, setPurchases] = useState([]);
  const [loadingPurchases, setLoadingPurchases] = useState(false);

  // progressi locali / meta
  const [localStartedMap, setLocalStartedMap] = useState({});
  const [localMeta, setLocalMeta] = useState({}); // { [huntId]: {title, imageUri, startedAt?} }

  // override dataStart e stats (da /last o locale, per HUNT)
  const [startOverrides, setStartOverrides] = useState({}); // { [huntId]: dateStart }
  const [statsOverrides, setStatsOverrides] = useState({}); // { [huntId]: { totalErrors, totalHintUsed } }

  // contatori locali per GAME (errors_used:<gameId>)
  const [gameLocalErr, setGameLocalErr] = useState({}); // { [gameId]: n }

  // stato: box cacce espandibile (parte chiuso)
  const [gamesExpanded, setGamesExpanded] = useState(false);

  // anti-loop/cleanup
  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const lastRefreshRef = useRef(0);
  const controllersRef = useRef([]);

  // anti-loop per idratazione
  const hydratedHuntsRef = useRef(new Set());
  const lastHydrateRunRef = useRef(0);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      controllersRef.current.forEach((c) => {
        try {
          c.abort();
        } catch {}
      });
      controllersRef.current = [];
    };
  }, []);

  // nickname da token
  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync("accessToken");
        if (token) {
          const decoded = decodeJWT(token);
          if (decoded?.unique_name) setNickname(decoded.unique_name);
        }
      } catch {}
    })();
  }, []);

  const makeController = () => {
    const c = new AbortController();
    controllersRef.current.push(c);
    setTimeout(() => {
      controllersRef.current = controllersRef.current.filter(
        (x) => x !== c && !x.signal.aborted
      );
    }, 0);
    return c;
  };

  /* ------------ API calls ------------ */
  const fetchCredits = async () => {
    if (!userId) return;
    setLoadingCredits(true);
    const c = makeController();
    try {
      const url = `/api/accounts/player-level-credits?userId=${encodeURIComponent(
        userId
      )}`;
      const { data } = await axiosInstance.get(url, {
        headers: { Accept: "application/json" },
        signal: c.signal,
      });
      if (!isMountedRef.current) return;
      const value = Number(
        data?.credits ?? data?.result?.credits ?? data?.data?.credits ?? 0
      );
      setCredits(Number.isFinite(value) ? value : 0);
      L("credits RAW:", { level: data?.level, credits: value });
    } catch (e) {
      if (!isMountedRef.current) return;
      L("Credits error:", e?.name === "AbortError" ? "aborted" : e?.message);
      setCredits(0);
    } finally {
      if (isMountedRef.current) setLoadingCredits(false);
    }
  };

  const loadLocalGameErrors = useCallback(async (gameItems) => {
    try {
      const kv = {};
      await Promise.all(
        (gameItems || []).map(async (g) => {
          const gid = Number(g?.id);
          if (!Number.isFinite(gid)) return;
          const v = await AsyncStorage.getItem(GAME_ERRORS_KEY(gid));
          const n = Number(v);
          kv[gid] = Number.isFinite(n) && n >= 0 ? n : 0;
        })
      );
      setGameLocalErr(kv);
      L("[LOCAL][GAME-ERR] loaded", Object.keys(kv).length, "games");
    } catch (e) {
      L("[LOCAL][GAME-ERR] error:", e?.message || e);
      setGameLocalErr({});
    }
  }, []);

  const fetchGames = async () => {
    if (!userId) return;
    setLoadingGames(true);
    const c = makeController();
    try {
      const url = `/api/treasure-hunt-games/players/${userId}`;
      L("GET", url);
      const { data } = await axiosInstance.get(url, { signal: c.signal });
      if (!isMountedRef.current) return;
      const arr = Array.isArray(data) ? data : [];
      L("[HISTORY][API] → player games:", arr.length);
      arr
        .slice(0, 5)
        .forEach((g) =>
          L(
            " • gameId:",
            g?.id,
            "| huntId:",
            g?.treasureHuntId,
            "| status:",
            g?.gameStatus,
            "| dateStart:",
            g?.dateStart || g?.dateStarted || "-"
          )
        );
      setGames(arr);
      // carica contatori locali per gameId
      loadLocalGameErrors(arr);
    } catch (e) {
      if (!isMountedRef.current) return;
      L("Games error:", e?.name === "AbortError" ? "aborted" : e?.message);
      setGames([]);
      setGameLocalErr({});
    } finally {
      if (isMountedRef.current) setLoadingGames(false);
    }
  };

  const fetchPurchases = async () => {
    if (!userId) return;
    setLoadingPurchases(true);
    const c = makeController();
    try {
      const url = `/api/treasure-hunt-purchases/list/${userId}`;
      L("GET", url);
      const { data } = await axiosInstance.get(url, { signal: c.signal });
      if (!isMountedRef.current) return;
      const arr = Array.isArray(data) ? data : [];
      setPurchases(arr);
      L("purchases:", arr.length);
    } catch (e) {
      if (!isMountedRef.current) return;
      L("Purchases error:", e?.name === "AbortError" ? "aborted" : e?.message);
      setPurchases([]);
    } finally {
      if (isMountedRef.current) setLoadingPurchases(false);
    }
  };

  /** Scansiona AsyncStorage e trova huntId con progresso locale + meta + stats cache. */
  const scanLocalStarted = useCallback(async () => {
    try {
      const keys = (await AsyncStorage.getAllKeys()) || [];
      const outMap = {};
      const idsForMeta = new Set();

      // 1) pattern chiavi note
      keys.forEach((k) => {
        if (LOCAL_POS_PATTERNS.some((re) => re.test(k))) {
          const id = extractHuntIdFromKey(k);
          if (Number.isFinite(id)) {
            outMap[String(id)] = true;
            idsForMeta.add(id);
          }
        }
      });

      // 2) controlla anche i valori JSON (nuove chiavi sconosciute)
      const kvs = await AsyncStorage.multiGet(keys);
      for (const [k, v] of kvs) {
        const id = extractHuntIdFromKey(k);
        if (!Number.isFinite(id)) continue;
        if (looksLikeProgressValue(v)) {
          if (!outMap[String(id)]) {
            L("[LOCAL] detected progress by value JSON for key:", k);
          }
          outMap[String(id)] = true;
          idsForMeta.add(id);
        }
      }

      // 3) assicurati di avere startedAt
      for (const id of idsForMeta) {
        const key = STARTED_AT_KEY(id);
        const existing = await AsyncStorage.getItem(key);
        if (!existing) {
          const nowIso = new Date().toISOString();
          await AsyncStorage.setItem(key, nowIso);
          L("[STARTDATE][LOCAL] created startedAt for hunt", id, nowIso);
        }
      }

      setLocalStartedMap(outMap);
      L("LOCAL started map:", JSON.stringify(outMap));

      // 4) meta e stats cache (max 8)
      const meta = {};
      const statsMap = {};
      const limited = Array.from(idsForMeta).slice(0, 8);
      await Promise.all(
        limited.map(async (huntId) => {
          try {
            const [playable, startedAt, statsJson] = await Promise.all([
              axiosInstance.get(
                `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`
              ),
              AsyncStorage.getItem(STARTED_AT_KEY(huntId)),
              AsyncStorage.getItem(STATS_KEY(huntId)),
            ]);
            const data = playable?.data || {};
            const title = data?.title || data?.name || `Caccia #${huntId}`;
            const imageUri = toAbsoluteUri(
              data?.imageThumbPath || data?.imagePath
            );
            meta[String(huntId)] = {
              title,
              imageUri: imageUri ? encodeURI(imageUri) : null,
              startedAt: startedAt || null,
            };
            if (statsJson) {
              try {
                const parsed = JSON.parse(statsJson);
                if (parsed && typeof parsed === "object") {
                  statsMap[String(huntId)] = {
                    totalErrors: Number(parsed.totalErrors ?? 0) || 0,
                    totalHintUsed: Number(parsed.totalHintUsed ?? 0) || 0,
                  };
                }
              } catch {}
            }
          } catch {
            const startedAt = await AsyncStorage.getItem(
              STARTED_AT_KEY(huntId)
            );
            meta[String(huntId)] = {
              title: `Caccia #${huntId}`,
              imageUri: null,
              startedAt: startedAt || null,
            };
            const statsJson = await AsyncStorage.getItem(STATS_KEY(huntId));
            if (statsJson) {
              try {
                const parsed = JSON.parse(statsJson);
                statsMap[String(huntId)] = {
                  totalErrors: Number(parsed.totalErrors ?? 0) || 0,
                  totalHintUsed: Number(parsed.totalHintUsed ?? 0) || 0,
                };
              } catch {}
            }
          }
        })
      );
      setLocalMeta(meta);
      if (Object.keys(statsMap).length > 0) {
        setStatsOverrides((prev) => ({ ...prev, ...statsMap }));
      }
    } catch (e) {
      setLocalStartedMap({});
      setLocalMeta({});
      L("LOCAL scan error:", e?.message || e);
    }
  }, []);

  /** Idrata dateStart + stats mancanti da /last */
  const hydrateMissingStartDates = useCallback(
    async (items) => {
      if (!userId || !Array.isArray(items) || items.length === 0) return;

      const targets = items
        .filter((g) => {
          const status = String(g?._effectiveStatus || g?.gameStatus || "")
            .toLowerCase()
            .trim();
          if (status !== "started") return false;

          const hid = g?.treasureHuntId ?? g?.treasureHunt?.id;
          if (hydratedHuntsRef.current.has(hid)) return false;

          const started =
            pickDate(g, [
              "datestarted",
              "dateStarted",
              "dateStart",
              "startDate",
              "startedAt",
              "_hydratedStart",
            ]) || null;
          return !started;
        })
        .map((g) => g?.treasureHuntId ?? g?.treasureHunt?.id)
        .filter((id) => Number.isFinite(id));

      if (targets.length === 0) return;

      const limited = targets.slice(0, 8);
      L("[STARTDATE] hydrate for hunts:", limited.join(", "));

      const startResults = {};
      const statsResults = {};

      await Promise.all(
        limited.map(async (hid) => {
          const c = makeController();
          try {
            const url = `/api/treasure-hunt-games/last/${encodeURIComponent(
              userId
            )}/${encodeURIComponent(hid)}`;
            const { data } = await axiosInstance.get(url, {
              signal: c.signal,
            });
            // date start
            const ds =
              pickDate(data, [
                "datestarted",
                "dateStarted",
                "dateStart",
                "startDate",
                "startedAt",
              ]) || null;

            if (ds) {
              startResults[String(hid)] = ds;
              L("[STARTDATE] from /last", hid, "| dateStart:", ds);
            } else {
              const localTs =
                (await AsyncStorage.getItem(STARTED_AT_KEY(hid))) ||
                localMeta[String(hid)]?.startedAt ||
                null;
              if (localTs) {
                startResults[String(hid)] = localTs;
                L("[STARTDATE] fallback LOCAL", hid, "| dateStart:", localTs);
              } else {
                L("[STARTDATE] no date for", hid);
              }
            }

            // stats (errori/aiuti)
            const totalErrors =
              Number(
                data?.totalErrors ??
                  data?.errors ??
                  data?.totalError ??
                  data?.errorCount ??
                  0
              ) || 0;

            const totalHintUsed =
              Number(
                data?.totalHintUsed ??
                  data?.hintsUsed ??
                  data?.totalHints ??
                  data?.hintCount ??
                  0
              ) || 0;

            statsResults[String(hid)] = { totalErrors, totalHintUsed };
            // cache locale (per HUNT)
            await AsyncStorage.setItem(
              STATS_KEY(hid),
              JSON.stringify({ totalErrors, totalHintUsed })
            );
            L(
              "[STATS] /last",
              hid,
              "| errors:",
              totalErrors,
              "| hints:",
              totalHintUsed
            );

            hydratedHuntsRef.current.add(hid);
          } catch (e) {
            L("[STARTDATE]/[STATS] /last error", hid, e?.message || e);
            const statsJson = await AsyncStorage.getItem(STATS_KEY(hid));
            if (statsJson) {
              try {
                const parsed = JSON.parse(statsJson);
                statsResults[String(hid)] = {
                  totalErrors: Number(parsed.totalErrors ?? 0) || 0,
                  totalHintUsed: Number(parsed.totalHintUsed ?? 0) || 0,
                };
              } catch {}
            }
          }
        })
      );

      // applica override se ci sono cambiamenti
      if (Object.keys(startResults).length > 0 && isMountedRef.current) {
        setStartOverrides((m) => {
          let changed = false;
          const next = { ...m };
          for (const [k, v] of Object.entries(startResults)) {
            if (m[k] !== v) {
              next[k] = v;
              changed = true;
            }
          }
          return changed ? next : m;
        });
      }
      if (Object.keys(statsResults).length > 0 && isMountedRef.current) {
        setStatsOverrides((m) => {
          let changed = false;
          const next = { ...m };
          for (const [k, v] of Object.entries(statsResults)) {
            const prev = m[k] || {};
            const prevErr = Number(prev.totalErrors ?? 0) || 0;
            const prevHint = Number(prev.totalHintUsed ?? 0) || 0;
            const apiErr = Number(v.totalErrors ?? 0) || 0;
            const apiHint = Number(v.totalHintUsed ?? 0) || 0;

            const te = Math.max(prevErr, apiErr);
            const th = Math.max(prevHint, apiHint);

            if (te !== prevErr || th !== prevHint) {
              next[k] = { totalErrors: te, totalHintUsed: th };
              changed = true;
            }
          }
          return changed ? next : m;
        });
      }
    },
    [userId, localMeta]
  );

  const refreshHistory = useCallback(async () => {
    if (!userId) return;
    if (inFlightRef.current) {
      L("⏳ skip: refresh già in corso");
      return;
    }
    inFlightRef.current = true;
    L("🔄 refresh avviato");
    try {
      await Promise.all([
        fetchCredits(),
        fetchGames(),
        fetchPurchases(),
        scanLocalStarted(),
      ]);
    } finally {
      inFlightRef.current = false;
      lastRefreshRef.current = Date.now();
      L("✔ refresh completato");
    }
  }, [userId, scanLocalStarted]);

  // montaggio
  useEffect(() => {
    if (userId) refreshHistory();
  }, [userId, refreshHistory]);

  // focus (throttle 2s)
  useFocusEffect(
    useCallback(() => {
      const now = Date.now();
      const elapsed = now - lastRefreshRef.current;
      if (elapsed > 2000) {
        L("→ focus WalletScreen: ricarico cronologia");
        refreshHistory();
      } else {
        L("→ focus WalletScreen: throttle (skip)");
      }
      return () => {
        controllersRef.current.forEach((c) => {
          try {
            c.abort();
          } catch {}
        });
        controllersRef.current = [];
      };
    }, [refreshHistory])
  );

  // ascolta eventi runtime dagli schermi di gioco (errore/aiuto)
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      "HUNT_STATS_UPDATE",
      async (evt) => {
        try {
          const huntId = Number(evt?.huntId);
          if (!Number.isFinite(huntId)) return;

          // 1) merge per HUNT (cache cumulativa)
          let prevHunt = {};
          try {
            prevHunt = JSON.parse(
              (await AsyncStorage.getItem(STATS_KEY(huntId))) || "{}"
            );
          } catch {}

          let totalErrors = Number(prevHunt.totalErrors ?? 0) || 0;
          let totalHintUsed = Number(prevHunt.totalHintUsed ?? 0) || 0;

          if (
            Number.isFinite(evt?.totalErrors) ||
            Number.isFinite(evt?.totalHintUsed)
          ) {
            if (Number.isFinite(evt.totalErrors))
              totalErrors = Number(evt.totalErrors);
            if (Number.isFinite(evt.totalHintUsed))
              totalHintUsed = Number(evt.totalHintUsed);
          } else {
            totalErrors += Number(evt?.deltaErrors ?? 0);
            totalHintUsed += Number(evt?.deltaHints ?? 0);
          }

          totalErrors = Math.max(0, totalErrors);
          totalHintUsed = Math.max(0, totalHintUsed);

          const nextHunt = { totalErrors, totalHintUsed };

          setStatsOverrides((m) => ({ ...m, [String(huntId)]: nextHunt }));
          await AsyncStorage.setItem(
            STATS_KEY(huntId),
            JSON.stringify(nextHunt)
          );
          L(
            "[LIVE][STATS][HUNT]",
            huntId,
            "→",
            nextHunt.totalErrors,
            "errors,",
            nextHunt.totalHintUsed,
            "hints"
          );

          // 2) per GAME locale
          const gid = Number(evt?.gameId);
          const totalErrorsGame = Number(evt?.totalErrorsGame);
          if (Number.isFinite(gid) && Number.isFinite(totalErrorsGame)) {
            const clamped = Math.max(0, totalErrorsGame);
            setGameLocalErr((m) => ({ ...m, [gid]: clamped }));
            await AsyncStorage.setItem(GAME_ERRORS_KEY(gid), String(clamped));
            L("[LIVE][STATS][GAME]", gid, "→", clamped, "errors");
          }
        } catch (e) {
          L("[LIVE][STATS] error:", e?.message || e);
        }
      }
    );
    return () => {
      try {
        sub.remove();
      } catch {}
    };
  }, []);

  /* ------------ Merge + ordinamento ------------ */
  const playedSorted = useMemo(() => {
    const raw = Array.isArray(games) ? games : [];

    const withEffective = raw.map((g) => {
      const s = String(g?.gameStatus || "")
        .toLowerCase()
        .trim();
      const huntId = g?.treasureHuntId ?? g?.treasureHunt?.id ?? g?.id;
      const hid = huntId != null ? String(huntId) : null;
      const locallyStarted = hid && localStartedMap[hid];

      let effective;
      if (locallyStarted && s !== "completed") {
        effective = "Started";
        L(
          "[MERGE] override to Started (local progress) for hunt",
          huntId,
          "| api:",
          g?.gameStatus
        );
      } else if (s === "completed") {
        effective = "Completed";
      } else if (s === "started") {
        effective = "Started";
      } else if (s === "purchased") {
        effective = "Purchased";
      } else if (!s || s === "created") {
        effective = locallyStarted ? "Started" : s ? "Created" : "";
      } else {
        effective = g?.gameStatus || "";
      }

      const apiStart =
        pickDate(g, [
          "datestarted",
          "dateStarted",
          "dateStart",
          "startDate",
          "startedAt",
        ]) || null;

      const hydratedStart =
        apiStart ||
        (hid ? startOverrides[hid] : null) ||
        (hid ? localMeta[hid]?.startedAt : null) ||
        null;

      if (effective.toLowerCase() === "started" && !apiStart) {
        L(
          "[STARTDATE][ROW] Missing API dateStart for hunt",
          huntId,
          "| using:",
          hydratedStart || "(none)"
        );
      }

      // contatori: massimo tra HUNT override, GAME locale e API
      const gid = Number(g?.id);
      const byHuntErrors = Number(statsOverrides[hid]?.totalErrors ?? 0) || 0;
      const byGameLocalErrors = Number(gameLocalErr[gid] ?? 0) || 0;
      const byGameApiErrors = Number(g?.totalErrors ?? 0) || 0;
      const totalErrors = Math.max(
        byHuntErrors,
        byGameLocalErrors,
        byGameApiErrors
      );

      const byHuntHints = Number(statsOverrides[hid]?.totalHintUsed ?? 0) || 0;
      const byApiHints = Number(g?.totalHintUsed ?? 0) || 0;
      const totalHintUsed = Math.max(byHuntHints, byApiHints);

      return {
        ...g,
        _effectiveStatus: effective,
        _hydratedStart: hydratedStart,
        _errors: totalErrors,
        _hints: totalHintUsed,
      };
    });

    // evita duplicati, poi append local-only
    const presentIds = new Set(
      withEffective
        .map((g) => g?.treasureHuntId ?? g?.treasureHunt?.id ?? g?.id)
        .filter((id) => id != null)
        .map((id) => String(id))
    );

    Object.keys(localStartedMap).forEach((hid) => {
      if (!presentIds.has(hid)) {
        const meta = localMeta[hid] || {};
        const o = statsOverrides[hid] || {};
        withEffective.push({
          id: `local-${hid}`,
          treasureHuntId: Number(hid),
          gameStatus: "Started",
          _effectiveStatus: "Started",
          localOnly: true,
          _hydratedStart: meta?.startedAt ?? null,
          treasureHuntTitle: meta.title || `Caccia #${hid}`,
          treasureHuntImagePath: meta.imageUri || null,
          _errors: Number(o.totalErrors ?? 0) || 0,
          _hints: Number(o.totalHintUsed ?? 0) || 0,
        });
        L(
          "[MERGE] add local-only Started row for hunt",
          hid,
          "| startedAt:",
          meta?.startedAt ?? "(none)"
        );
      }
    });

    const rank = (s) => {
      const t = String(s || "").toLowerCase();
      if (t === "started") return 0;
      if (t === "completed") return 1;
      if (t === "created") return 2;
      if (t === "purchased") return 3;
      return 4;
    };

    const getStart = (g) =>
      g?._hydratedStart ||
      pickDate(g, [
        "datestarted",
        "dateStarted",
        "dateStart",
        "startDate",
        "startedAt",
      ]) ||
      null;

    const sorted = withEffective.slice().sort((a, b) => {
      const ra = rank(a?._effectiveStatus);
      const rb = rank(b?._effectiveStatus);
      if (ra !== rb) return ra - rb;
      const da = parseMaybeDate(getStart(a))?.getTime() ?? 0;
      const db = parseMaybeDate(getStart(b))?.getTime() ?? 0;
      return db - da;
    });

    const out = sorted.filter(
      (g) =>
        String(g?._effectiveStatus || g?.gameStatus || "").toLowerCase() !==
        "purchased"
    );

    return out;
  }, [
    games,
    localStartedMap,
    localMeta,
    startOverrides,
    statsOverrides,
    gameLocalErr,
  ]);

  // elenco visibile (5 chiuso, tutti aperto)
  const visiblePlayed = useMemo(
    () => (gamesExpanded ? playedSorted : playedSorted.slice(0, 5)),
    [gamesExpanded, playedSorted]
  );

  // Idrata le dateStart + stats mancanti (throttle 1s)
  useEffect(() => {
    if (!Array.isArray(playedSorted) || playedSorted.length === 0) return;
    const now = Date.now();
    if (now - lastHydrateRunRef.current < 1000) return;
    lastHydrateRunRef.current = now;
    hydrateMissingStartDates(playedSorted);
  }, [playedSorted, hydrateMissingStartDates]);

  /* ------------ UI ------------ */
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#FFFFFF", "#DDDDDD"]}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: FOOTER_BAR_H + insets.bottom + 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Portafoglio</Text>
          </View>

          {/* Intro */}
          <Pressable
            onPress={() => navigation.navigate("GemmeScreen")}
            accessibilityRole="button"
            accessibilityLabel="Apri Gemme"
            style={({ pressed }) => [
              styles.introContainer,
              pressed && { opacity: 0.9, transform: [{ scale: 0.995 }] },
            ]}
          >
            <View style={styles.iconBox}>
              <Image
                source={require("../../../assets/icons/walletTriangle.png")}
                style={styles.iconImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.introTextBox}>
              <Text style={styles.introTitle}>Ciao {nickname},</Text>
              <Text style={styles.introSubtitle}>
                Gestisci i tuoi crediti The Seekers e{"\n"}
                utilizzali negli esercenti convenzionati.
              </Text>
            </View>
          </Pressable>

          {/* Crediti */}
          <View style={styles.creditsCard}>
            <Text style={styles.creditsTitle}>Crediti guadagnati</Text>

            <View style={styles.creditsContent}>
              <View style={styles.circleWrapper}>
                <Image
                  source={require("../../../assets/images/circleWallet.png")}
                  style={styles.circleImage}
                  resizeMode="contain"
                />
                {loadingCredits ? (
                  <ActivityIndicator style={{ position: "absolute" }} />
                ) : (
                  <Text style={styles.creditsNumber}>{credits}</Text>
                )}
              </View>
            </View>
          </View>

          {/* Partner */}
          <View style={styles.partnersSection}>
            <Text style={styles.partnersTitle}>Partner convenzionati</Text>

            <View style={styles.partnersRow}>
              <Pressable style={styles.partnerBtn} onPress={() => {}}>
                <View style={styles.partnerBtnInner}>
                  <Image
                    source={require("../../../assets/images/Shopping_cart.png")}
                    style={styles.partnerIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.partnerBtnText}>Esercenti</Text>
                </View>
              </Pressable>

              <Pressable style={styles.partnerBtn} onPress={() => {}}>
                <View style={styles.partnerBtnInner}>
                  <Image
                    source={require("../../../assets/icons/heart.png")}
                    style={styles.partnerIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.partnerBtnText}>Enti benefici</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Cronologia */}
          <View style={{ marginTop: 20, marginHorizontal: 16 }}>
            <Text style={styles.partnersTitle}>Cronologia</Text>
          </View>

          {/* Cacce giocate (collassabile) */}
          <View style={styles.historySection}>
            <View style={styles.historyCard}>
              {/* Header + freccia toggle */}
              <Pressable
                onPress={() => setGamesExpanded((x) => !x)}
                style={styles.cardHeaderRow}
                accessibilityRole="button"
                accessibilityLabel="Espandi o riduci Cacce al tesoro giocate"
              >
                <Text style={styles.historyCardText}>
                  Cacce al tesoro giocate
                </Text>
              </Pressable>

              {loadingGames ? (
                <ActivityIndicator style={{ marginTop: 8 }} />
              ) : playedSorted.length === 0 ? (
                <Text style={styles.historyEmpty}>Nessuna caccia giocata.</Text>
              ) : (
                <>
                  {visiblePlayed.map((g) => {
                    const huntId =
                      g?.treasureHuntId ?? g?.treasureHunt?.id ?? g?.id;

                    const started =
                      g?._hydratedStart ||
                      pickDate(g, [
                        "datestarted",
                        "dateStarted",
                        "dateStart",
                        "startDate",
                        "startedAt",
                      ]);

                    const completed = pickDate(g, [
                      "datecomplete",
                      "dateComplete",
                      "endDate",
                      "completedAt",
                    ]);

                    const huntName =
                      g?.treasureHuntTitle ??
                      g?.treasureHunt?.name ??
                      g?.treasureHuntName ??
                      g?.name ??
                      (g?.localOnly
                        ? `Caccia #${g?.treasureHuntId ?? "-"}`
                        : `Caccia #${g?.treasureHuntId ?? "-"}`);

                    const imgSource = g?.localOnly
                      ? g?.treasureHuntImagePath
                        ? { uri: g.treasureHuntImagePath }
                        : require("../../../assets/images/castle-arrow.png")
                      : resolveGameImage(g);

                    const errors =
                      Number(g?._errors ?? g?.totalErrors ?? 0) || 0;
                    const hints =
                      Number(g?._hints ?? g?.totalHintUsed ?? 0) || 0;

                    return (
                      <View key={String(g.id)} style={styles.historyRow}>
                        {/* sinistra */}
                        <View style={styles.historyRowLeft}>
                          <Image
                            source={imgSource}
                            style={styles.historyThumb}
                            resizeMode="cover"
                          />

                          <View style={styles.historyTextCol}>
                            <Text
                              style={styles.historyTitle}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {huntName}
                              {g?.localOnly ? " (locale)" : ""}
                            </Text>

                            <Text style={styles.historyMeta}>
                              Stato: {g._effectiveStatus || g.gameStatus || "-"}
                            </Text>

                            {started ? (
                              <Text style={styles.historyMeta}>
                                Iniziata il {formatDate(started)}
                              </Text>
                            ) : null}

                            {completed ? (
                              <Text
                                style={styles.historyMeta}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                              >
                                Completata il{"\u00A0"}
                                {formatDate(completed)}
                              </Text>
                            ) : null}
                          </View>
                        </View>

                        {/* destra: contatori live */}
                        <View style={styles.historyRowRight}>
                          <View style={styles.statItem}>
                            <Text style={styles.statValue}>{hints}</Text>
                            <Image
                              source={require("../../../assets/icons/moneta_arancione.png")}
                              style={styles.statIcon}
                              resizeMode="contain"
                            />
                          </View>

                          <View style={styles.statItem}>
                            <Text style={styles.statValue}>{errors}</Text>
                            <Image
                              source={require("../../../assets/icons/rombo.png")}
                              style={styles.statIcon}
                              resizeMode="contain"
                            />
                          </View>

                          <View style={styles.statItem}>
                            <Text style={styles.statValue}>
                              {Number(g.participants ?? 0)}
                            </Text>
                            <Image
                              source={require("../../../assets/icons/moneta_arancione.png")}
                              style={[
                                styles.statIcon,
                                { tintColor: "#007AFF" },
                              ]}
                              resizeMode="contain"
                            />
                          </View>
                        </View>
                      </View>
                    );
                  })}

                  {/* bottone espandi/chiudi in fondo (solo se >5) */}
                  {playedSorted.length > 5 && (
                    <Pressable
                      onPress={() => setGamesExpanded((x) => !x)}
                      style={[styles.expandToggle, styles.expandToggleColumn]}
                      accessibilityRole="button"
                      accessibilityLabel={
                        gamesExpanded ? "Mostra meno" : "Mostra tutto"
                      }
                    >
                      <Text style={styles.expandLabel}>
                        {gamesExpanded ? "Mostra meno" : "Mostra tutto"}
                      </Text>

                      <Image
                        source={require("../../../assets/icons/arrow.png")}
                        style={[
                          styles.expandIconSmall,
                          {
                            transform: [
                              { rotate: gamesExpanded ? "270deg" : "90deg" },
                            ],
                          },
                        ]}
                        resizeMode="contain"
                      />
                    </Pressable>
                  )}
                </>
              )}
            </View>
          </View>

          {/* Acquisti */}
          <View style={styles.historySection}>
            <View style={styles.historyCard}>
              <Text style={styles.historyCardText}>Acquisti effettuati</Text>

              {loadingPurchases ? (
                <ActivityIndicator style={{ marginTop: 8 }} />
              ) : purchases.length === 0 ? (
                <Text style={styles.historyEmpty}>Nessun acquisto.</Text>
              ) : (
                purchases.map((p) => {
                  const title =
                    p?.treasureHuntTitle ||
                    p?.title ||
                    `Caccia #${p?.treasureHuntId ?? p?.id ?? "-"}`;

                  const created =
                    p?.date ||
                    p?.createdAt ||
                    p?.purchaseDate ||
                    p?.orderDate ||
                    p?.timestamp;

                  const imgPath =
                    p?.treasureHuntImageThumbPath ||
                    p?.treasureHuntImagePath ||
                    p?.treasureHunt?.imageThumbPath ||
                    p?.treasureHunt?.imagePath;

                  // prezzo formattato "€ 12,34"
                  const price = pickPrice(p);
                  const { int, dec } = formatEuroParts(price);

                  return (
                    <View
                      key={String(p.id ?? `${title}-${created}`)}
                      style={styles.historyRow}
                    >
                      {/* sinistra: thumb + testi */}
                      <View style={styles.historyRowLeft}>
                        <Image
                          source={
                            imgPath
                              ? { uri: encodeURI(toAbsoluteUri(imgPath)) }
                              : require("../../../assets/images/castle-arrow.png")
                          }
                          style={styles.historyThumb}
                          resizeMode="cover"
                        />
                        <View style={styles.historyTextCol}>
                          <Text
                            style={styles.historyTitle}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {title}
                          </Text>
                          <Text style={styles.historyMeta}>
                            {formatDate(created)}
                          </Text>
                        </View>
                      </View>

                      {/* destra: prezzo */}
                      <View style={styles.priceCol}>
                        <View style={styles.priceRow}>
                          <Text style={styles.priceCurrency}>€</Text>
                          <Text style={styles.priceInt}>{int}</Text>
                          <Text style={styles.priceDec}>,{dec}</Text>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </View>
        </ScrollView>

        <Footer
          activeTab="portfolio"
          setActiveTab={(tab) => {
            if (tab === "portfolio") return;
            navigation.navigate(
              tab === "play"
                ? "Main"
                : tab === "profile"
                ? "ProfileScreen"
                : "WalletScreen"
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}
