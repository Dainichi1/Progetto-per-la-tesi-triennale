// screens/Home/Hunts_details/Game/HuntHelp/HuntHelpScreen.js
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./HuntHelpScreen.styles";
import HelpBottomSlider from "./HelpBottomSlider";
import { getErrorsForGame } from "../ErrorScreen/errors.api";

// in-RAM gameId per caccia
import { getLastGameId, setLastGameId } from "../gameId.store";

// hints per gioco (totali) + purchased per-enigma (per partita)
import {
  getHintsForGame,
  setHintsForGame,
  hydrateHintsFromServer,
  isHintPurchased,
  setHintPurchased,
} from "../hints.store";

/* ============== log + utils ============== */
const HLOG = (...a) => console.log("[HELP]", ...a);
const HERR = (...a) => console.log("[HELP][ERR]", ...a);

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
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

/* ============== API ============== */
async function apiGetPlayable(huntId) {
  const url = `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`;
  HLOG("API ▶ GET playable", url);
  const res = await axiosInstance.get(url, { validateStatus: () => true });
  HLOG("API ◀ playable", res?.status);
  if (!(res?.status >= 200 && res?.status < 300)) {
    throw new Error(`playable status ${res?.status}`);
  }
  return res?.data ?? null;
}

async function apiGetGameStats(treasureHuntGameId) {
  const tryEndpoints = [
    `/api/treasure-hunt-games/detail/${encodeURIComponent(treasureHuntGameId)}`,
    `/api/treasure-hunt-games/${encodeURIComponent(treasureHuntGameId)}`,
  ];
  for (const url of tryEndpoints) {
    try {
      HLOG("API ▶ GET stats", url);
      const res = await axiosInstance.get(url, { validateStatus: () => true });
      HLOG("API ◀ stats", res?.status);
      if (res?.status >= 200 && res?.status < 300 && res?.data) return res.data;
    } catch (e) {
      HERR("stats failed", e?.message || e);
    }
  }
  return null;
}

async function apiGetDetail({ playerId, huntId }) {
  const params = { PlayerId: playerId, TreasureHuntId: huntId };
  HLOG("API ▶ GET detail", params);
  const res = await axiosInstance.get(`/api/treasure-hunts/detail`, {
    params,
    validateStatus: () => true,
  });
  HLOG("API ◀ detail", res?.status);
  if (!(res?.status >= 200 && res?.status < 300)) {
    throw new Error(`detail status ${res?.status}`);
  }
  return res?.data ?? null;
}

async function apiCreateGameFree({ userId, treasureHuntId }) {
  const params = { userId, treasureHuntId };
  HLOG("API ▶ POST create-free", params);
  const res = await axiosInstance.post(
    `/api/treasure-hunt-games/create-free`,
    null,
    { params, validateStatus: () => true },
  );
  HLOG("API ◀ create-free", res?.status);
  if (!(res?.status >= 200 && res?.status < 300)) {
    throw new Error(`create-free status ${res?.status}`);
  }
  const id =
    Number(res?.data?.id) ||
    Number(res?.data?.treasureHuntGameId) ||
    Number(res?.data);
  if (!Number.isFinite(id) || id <= 0) {
    throw new Error("create-free: id non trovato nella risposta");
  }
  return id;
}

async function apiStartTreasureHuntGame(id) {
  const url = `/api/treasure-hunt-games/start/${encodeURIComponent(id)}`;
  HLOG("API ▶ PATCH start", url);
  const res = await axiosInstance.patch(url, null, {
    validateStatus: () => true,
  });
  HLOG("API ◀ start", res?.status);
  if (!(res?.status === 200 || res?.status === 204)) {
    throw new Error(`start status ${res?.status}`);
  }
  return true;
}

async function apiUpdateHintUsedAbsolute({
  treasureHuntGameId,
  currentEnigmaId,
  totalHintsUsed,
}) {
  const id = toNum(treasureHuntGameId, NaN);
  const enigmaId = toNum(currentEnigmaId, NaN);
  const total = Math.max(0, toNum(totalHintsUsed, 0));
  if (!Number.isFinite(id) || id <= 0) throw new Error("GameId non valido");
  if (!Number.isFinite(enigmaId) || enigmaId <= 0)
    throw new Error("EnigmaId non valido");

  const body = {
    treasureHuntGameId: id,
    currentEnigmaId: enigmaId,
    currentEnigmaHintUsed: true,
    totalHintsUsed: total,
  };

  HLOG("API ▶ PATCH update-hint-used", body);
  const res = await axiosInstance.patch(
    `/api/treasure-hunt-games/update-hint-used`,
    body,
    { validateStatus: () => true },
  );
  HLOG("API ◀ update-hint-used", res?.status, res?.data ?? null);

  if (!(res?.status >= 200 && res?.status < 300)) {
    throw new Error(`PATCH hint-used status ${res?.status}`);
  }

  const serverTotal = pickNum(
    res?.data?.totalHintsUsed ?? res?.data?.hintsUsed ?? res?.data?.hints_count,
    NaN,
  );
  return Number.isFinite(serverTotal) ? serverTotal : total;
}

/* ============== Component ============== */
export default function HuntHelpScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    huntId,
    playerId,
    trialIndex: trialIndexParam = 0,
    enigmaIndex: enigmaIndexParam = 0,
    treasureHuntGameId: thgIdFromParams,
    creditsTotal: creditsTotalParam,
  } = route.params ?? {};

  const trialIndex = Number.isFinite(Number(trialIndexParam))
    ? Number(trialIndexParam)
    : 0;
  const enigmaIndex = Number.isFinite(Number(enigmaIndexParam))
    ? Number(enigmaIndexParam)
    : 0;

  const initialFromStore = getLastGameId(huntId);

  const [unlocked, setUnlocked] = useState(false);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const [loadingBoot, setLoadingBoot] = useState(true);
  const [apiErr, setApiErr] = useState("");
  const [data, setData] = useState(null);
  const [gameStats, setGameStats] = useState(null);

  const [resolvedGameId, setResolvedGameId] = useState(
    toNum(thgIdFromParams, null) ?? toNum(initialFromStore, null) ?? null,
  );

  const [creditsTotal, setCreditsTotal] = useState(null);
  const [creditsLeft, setCreditsLeft] = useState(null);

  const [coinsRowW, setCoinsRowW] = useState(0);
  const COINS_MAX = 34;
  const COINS_MIN = 18;
  const COINS_HPAD = 24;

  const currentTrial = useMemo(
    () => data?.treasureTrials?.[trialIndex] ?? null,
    [data, trialIndex],
  );
  const currentEnigma = useMemo(
    () => currentTrial?.enigmas?.[enigmaIndex] ?? null,
    [currentTrial, enigmaIndex],
  );
  const hintText = (currentEnigma?.hint ?? currentTrial?.hint ?? "").trim();
  const currentEnigmaId = toNum(currentEnigma?.id, null);

  /** calcolo crediti */
  const computeCreditsNow = useCallback(
    ({ playable, stats, gameId, hintsOverride = null }) => {
      const totalFromPlayable = pickNum(playable?.credits, null);
      const totalFromParam =
        Number.isFinite(Number(creditsTotalParam)) &&
        Number(creditsTotalParam) > 0
          ? Number(creditsTotalParam)
          : null;

      const total =
        (totalFromPlayable && totalFromPlayable > 0
          ? totalFromPlayable
          : totalFromParam && totalFromParam > 0
            ? totalFromParam
            : 4) || 4;

      const usedErrorsFromStore = getErrorsForGame(gameId);
      const usedErrorsFromStats =
        pickNum(stats?.errorsUsed) ??
        pickNum(stats?.totalErrors) ??
        pickNum(stats?.errors_count) ??
        null;

      const usedErrors =
        usedErrorsFromStore ??
        (usedErrorsFromStats != null ? usedErrorsFromStats : 0);

      const usedHintsFromStore = getHintsForGame(gameId);
      const usedHintsFromStats =
        pickNum(stats?.hintsUsed) ??
        pickNum(stats?.totalHints) ??
        pickNum(stats?.hints_count) ??
        null;

      const usedHints =
        (Number.isFinite(Number(hintsOverride))
          ? Number(hintsOverride)
          : null) ??
        usedHintsFromStore ??
        (usedHintsFromStats != null ? usedHintsFromStats : 0);

      const usedTotal = Math.max(0, (usedErrors || 0) + (usedHints || 0));

      setCreditsTotal(total);
      setCreditsLeft(clamp(total - usedTotal, 0, total));

      HLOG("CREDITS", {
        total,
        usedErrors,
        usedHints,
        usedTotal,
        gameId,
      });
    },
    [creditsTotalParam],
  );

  /* ===== Resolve gameId su richiesta ===== */
  const resolveGameIdNow = useCallback(async () => {
    const fromStore = toNum(getLastGameId(huntId), NaN);
    if (Number.isFinite(fromStore) && fromStore > 0) {
      setResolvedGameId(fromStore);
      return fromStore;
    }

    const cur = toNum(resolvedGameId, NaN);
    if (Number.isFinite(cur) && cur > 0) return cur;

    const fromParams = toNum(thgIdFromParams, NaN);
    if (Number.isFinite(fromParams) && fromParams > 0) {
      setResolvedGameId(fromParams);
      setLastGameId(huntId, fromParams);
      return fromParams;
    }

    let ply = data;
    if (!ply) {
      ply = await apiGetPlayable(huntId);
      setData(ply);
    }

    const viaPlayable = [
      ply?.lastTreasureHuntGameId,
      ply?.treasureHuntGameId,
      ply?.currentGameId,
      ply?.treasureHunt?.currentGameId,
    ]
      .map((x) => toNum(x, NaN))
      .find((x) => Number.isFinite(x) && x > 0);

    if (viaPlayable) {
      setResolvedGameId(viaPlayable);
      setLastGameId(huntId, viaPlayable);
      return viaPlayable;
    }

    if (playerId) {
      const d = await apiGetDetail({ playerId, huntId });
      const fromDetail =
        toNum(d?.lastTreasureHuntGameId, NaN) ||
        toNum(d?.treasureHuntGameId, NaN);

      if (Number.isFinite(fromDetail) && fromDetail > 0) {
        setResolvedGameId(fromDetail);
        setLastGameId(huntId, fromDetail);
        return fromDetail;
      }

      const createdId = await apiCreateGameFree({
        userId: playerId,
        treasureHuntId: huntId,
      });
      await apiStartTreasureHuntGame(createdId);
      setResolvedGameId(createdId);
      setLastGameId(huntId, createdId);
      return createdId;
    }

    throw new Error("Sessione di gioco non trovata");
  }, [huntId, playerId, thgIdFromParams, resolvedGameId, data]);

  /* ===== Boot ===== */
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoadingBoot(true);
        setApiErr("");

        const ply = await apiGetPlayable(huntId);

        // resolve id
        let thgId =
          toNum(thgIdFromParams, null) ??
          toNum(initialFromStore, null) ??
          toNum(resolvedGameId, null);

        if (!thgId) {
          const cand = [
            ply?.lastTreasureHuntGameId,
            ply?.treasureHuntGameId,
            ply?.currentGameId,
            ply?.treasureHunt?.currentGameId,
          ]
            .map((x) => toNum(x, null))
            .find((x) => x && x > 0);
          thgId = cand || null;
        }

        if (!thgId && playerId) {
          const d = await apiGetDetail({ playerId, huntId });
          thgId =
            toNum(d?.lastTreasureHuntGameId, null) ??
            toNum(d?.treasureHuntGameId, null) ??
            null;
        }

        if (!alive) return;

        setData(ply);
        setResolvedGameId(thgId || null);
        if (toNum(thgId, NaN) > 0) setLastGameId(huntId, thgId);

        const stats = thgId ? await apiGetGameStats(thgId) : null;
        if (!alive) return;
        setGameStats(stats);

        if (thgId) {
          const serverHints =
            stats?.hintsUsed ?? stats?.totalHints ?? stats?.hints_count ?? 0;
          await hydrateHintsFromServer(thgId, serverHints);
        }

        // init unlocked per-enigma per-partita
        const t = ply?.treasureTrials?.[trialIndex];
        const enigma = t?.enigmas?.[enigmaIndex] ?? null;
        const eid = toNum(enigma?.id, null);

        const apiFlag = Boolean(
          enigma?.hintUsed ||
          enigma?.isHintUsed ||
          enigma?.hintUnlocked ||
          enigma?.isHintUnlocked,
        );

        let purchased = false;
        if (thgId && eid) purchased = await isHintPurchased(thgId, eid);

        if (!alive) return;
        setUnlocked(Boolean(apiFlag || purchased));

        computeCreditsNow({ playable: ply, stats, gameId: thgId });

        HLOG("BOOT ✓", {
          huntId,
          thgId,
          trialIndex,
          enigmaIndex,
          enigmaId: eid,
          unlocked: Boolean(apiFlag || purchased),
          apiFlag,
          purchased,
        });
      } catch (e) {
        if (!alive) return;
        HERR("BOOT ❌", e?.message || e);
        setApiErr(
          e?.response?.data?.title ||
            e?.response?.data?.message ||
            e?.message ||
            "Errore nel caricamento dell'aiuto.",
        );
      } finally {
        if (alive) setLoadingBoot(false);
      }
    })();

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [huntId, playerId, thgIdFromParams, trialIndex, enigmaIndex]);

  /* ===== Header ===== */
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: "Aiuto",
      headerTitleAlign: "center",
      headerBackTitleVisible: false,
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: "#FFFFFF",
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerRight: () => (
        <Pressable
          onPress={() =>
            navigation.navigate("HuntMenu", {
              huntId,
              treasureHuntGameId: resolvedGameId ?? getLastGameId(huntId),
              playerId,
            })
          }
          hitSlop={10}
          style={s.headerIconBtn}
          accessibilityRole="button"
          accessibilityLabel="Apri menù"
        >
          <Image
            source={require("../../../../../assets/images/start_binoculars.png")}
            style={s.headerIconImg}
            resizeMode="contain"
          />
        </Pressable>
      ),
    });
  }, [navigation, huntId, resolvedGameId, playerId]);

  const onReturnToEnigma = () => navigation.goBack();
  const canBuy = (Number(creditsLeft) || 0) > 0;

  /* ===== compra hint: 1 per enigma per partita ===== */
  const purchaseHintIfNeeded = useCallback(async () => {
    const gid = toNum(await resolveGameIdNow(), NaN);
    const eid = toNum(currentEnigmaId, NaN);

    if (!Number.isFinite(gid) || gid <= 0) throw new Error("GameId mancante");
    if (!Number.isFinite(eid) || eid <= 0) throw new Error("EnigmaId mancante");

    const already = await isHintPurchased(gid, eid);
    if (already) {
      HLOG("purchaseHintIfNeeded ▶ already purchased", { gid, eid });
      return {
        gid,
        eid,
        confirmedTotal: getHintsForGame(gid) ?? 0,
        skipped: true,
      };
    }

    const prev =
      getHintsForGame(gid) ??
      pickNum(gameStats?.hintsUsed) ??
      pickNum(gameStats?.totalHints) ??
      pickNum(gameStats?.hints_count) ??
      0;

    const next = prev + 1;

    const confirmed = await apiUpdateHintUsedAbsolute({
      treasureHuntGameId: gid,
      currentEnigmaId: eid,
      totalHintsUsed: next,
    });

    setHintsForGame(gid, confirmed);
    await setHintPurchased(gid, eid, true);
    setLastGameId(huntId, gid);

    HLOG("purchaseHintIfNeeded ✓", { gid, eid, prev, next, confirmed });
    return { gid, eid, confirmedTotal: confirmed, skipped: false };
  }, [resolveGameIdNow, currentEnigmaId, gameStats, huntId]);

  const handleUnlock = async () => {
    if (unlocked || unlockBusy) return;

    if (!canBuy) {
      Alert.alert(
        "Crediti esauriti",
        "Hai terminato i crediti in palio, non puoi acquistare altri aiuti.",
      );
      return;
    }

    try {
      setUnlockBusy(true);

      const gid = toNum(await resolveGameIdNow(), NaN);
      const eid = toNum(currentEnigmaId, NaN);

      // se già purchased → non "comprare", solo sbloccare UI
      if (Number.isFinite(gid) && Number.isFinite(eid)) {
        const already = await isHintPurchased(gid, eid);
        if (already) {
          setUnlocked(true);
          computeCreditsNow({ playable: data, stats: gameStats, gameId: gid });
          return;
        }
      }

      setUnlocked(true);

      const r = await purchaseHintIfNeeded();

      // aggiorna crediti subito usando override hints confermato
      computeCreditsNow({
        playable: data,
        stats: gameStats,
        gameId: r.gid,
        hintsOverride: r.confirmedTotal,
      });
    } catch (e) {
      HERR("unlock failed", e?.message || e);
      setUnlocked(false);
      Alert.alert(
        "Impossibile sbloccare l'aiuto",
        e?.message?.includes?.("Sessione di gioco non trovata")
          ? "Sessione di gioco non trovata. Avvia la caccia o riprova dal Menù."
          : e?.message || "Non riesco a sincronizzare col server. Riprova.",
      );
    } finally {
      setUnlockBusy(false);
    }
  };

  /* ============== UI ============== */
  return (
    <SafeAreaView style={s.safe}>
      <View style={s.bg}>
        <View style={s.content}>
          <View style={s.helpRow}>
            <Image
              source={require("../../../../../assets/images/logout.png")}
              style={s.helpIcon}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <View style={s.helpTexts}>
              <Text style={s.helpTitle}>Hai bisogno di aiuto?</Text>
              <Text style={s.helpSubtitle}>
                Per ogni enigma puoi riscattare un aiuto rinunciando ad un
                credito in palio.
              </Text>
            </View>
          </View>

          <View style={s.exchangeRow}>
            <Text style={s.exchangeText}>1 Credito = 1 Aiuto.</Text>
            <View style={s.exchangeCard}>
              <Image
                source={require("../../../../../assets/images/creditForHelp.png")}
                style={s.exchangeImg}
                resizeMode="contain"
              />
            </View>
          </View>

          <View style={s.helpSection}>
            <Image
              source={require("../../../../../assets/images/help.png")}
              style={s.helpImg}
              resizeMode="contain"
            />
          </View>

          {!unlocked && creditsTotal != null && creditsLeft != null && (
            <View style={s.creditsWrap}>
              <View style={s.creditsCardContainer}>
                <View
                  style={[
                    s.creditsCard,
                    {
                      height: Math.max(
                        54,
                        ((coinsRowW > 0
                          ? Math.floor(
                              Math.max(0, coinsRowW - COINS_HPAD * 2) /
                                Math.max(1, creditsTotal) -
                                4,
                            )
                          : COINS_MAX) || COINS_MAX) + 36,
                      ),
                    },
                  ]}
                  onLayout={(e) => setCoinsRowW(e.nativeEvent.layout.width)}
                >
                  <View style={[s.coinsRow, { paddingHorizontal: COINS_HPAD }]}>
                    {(() => {
                      const total = Math.max(1, Number(creditsTotal) || 4);
                      const leftRaw = Number(creditsLeft);
                      const left = Number.isFinite(leftRaw)
                        ? clamp(leftRaw, 0, total)
                        : total;
                      const used = clamp(total - left, 0, total);

                      const avail = Math.max(0, coinsRowW - COINS_HPAD * 2);
                      const sizeFromWidth =
                        avail > 0 ? Math.floor(avail / total) - 4 : COINS_MAX;
                      const coinSize = Math.max(
                        COINS_MIN,
                        Math.min(COINS_MAX, sizeFromWidth),
                      );

                      return Array.from({ length: total }).map((_, i) => {
                        const idxFromRight = total - 1 - i;
                        const isFaded = idxFromRight < used;
                        const src = isFaded
                          ? require("../../../../../assets/images/coinFade.png")
                          : require("../../../../../assets/icons/moneta_arancione.png");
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
                    <Text style={s.creditsLeftText}>{creditsLeft}</Text>
                    <Text style={s.creditsSlashText}>/</Text>
                    <Text style={s.creditsTotalText}>{creditsTotal}</Text>
                    <Text> Crediti</Text>
                  </Text>
                </View>
              </View>
            </View>
          )}

          {unlocked && (
            <>
              {loadingBoot ? (
                <View style={s.successLoaderWrap}>
                  <ActivityIndicator />
                </View>
              ) : apiErr ? (
                <View style={s.successBox}>
                  <Text style={s.successTitle}>Aiuto sbloccato</Text>
                  <Text style={s.successText}>{apiErr}</Text>
                </View>
              ) : (
                <View style={s.successBox}>
                  <Text style={s.successTitle}>Aiuto sbloccato</Text>
                  <Text style={s.successText}>
                    {hintText?.length ? hintText : "—"}
                  </Text>
                </View>
              )}

              <Pressable
                onPress={onReturnToEnigma}
                style={({ pressed }) => [
                  s.returnBtn,
                  pressed && s.returnBtnPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Torna all'enigma"
              >
                <Text style={s.returnBtnText}>Torna all'enigma</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>

      {!unlocked && (
        <HelpBottomSlider
          onUnlock={handleUnlock}
          disabled={!canBuy || unlockBusy}
        />
      )}
    </SafeAreaView>
  );
}
