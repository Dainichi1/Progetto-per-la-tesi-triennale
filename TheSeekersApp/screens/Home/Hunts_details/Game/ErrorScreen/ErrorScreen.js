import React, {
  useLayoutEffect,
  useCallback,
  useEffect,
  useState,
  useMemo,
} from "react";
import { SafeAreaView, View, Text, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./ErrorScreen.styles";
import GradientButtonRed from "../../../../../components/GradientButtonRed";

// ✅ store in-memory (RAM)
import { getErrorsForGame } from "../ErrorScreen/errors.api"; // errori fatti localmente
import { getHintsForGame } from "../hints.store"; // aiuti acquistati localmente

/* ===== LOG ===== */
const ELOG = (...a) => console.log("[ERROR-SCREEN]", ...a);
const EERR = (...a) => console.log("[ERROR-SCREEN][ERR]", ...a);

/* ===== Helpers ===== */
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
const pickNumber = (...vals) => {
  for (const v of vals) {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return NaN;
};

/* ===== API helpers ===== */
async function apiGetPlayable(huntId) {
  const url = `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`;
  ELOG("GET", url, { huntId });
  const res = await axiosInstance.get(url);
  return res?.data ?? null;
}

async function apiGetGameStats(treasureHuntGameId) {
  const tryEndpoints = [
    `/api/treasure-hunt-games/detail/${encodeURIComponent(treasureHuntGameId)}`,
    `/api/treasure-hunt-games/${encodeURIComponent(treasureHuntGameId)}`,
  ];
  for (const url of tryEndpoints) {
    try {
      ELOG("GET", url);
      const res = await axiosInstance.get(url, { validateStatus: () => true });
      if (res?.status >= 200 && res?.status < 300 && res?.data) {
        return res.data;
      }
    } catch (e) {
      EERR("stats fetch failed on", url, e?.message || e);
    }
  }
  return null;
}

export default function ErrorScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const {
    huntId,
    treasureHuntGameId,
    trialIndex: trialIndexParam = 0,
    enigmaIndex: enigmaIndexParam = 0,
    enigmaRouteName = "HuntGame",
    // 👇 arriva da CodeInputBox subito dopo bump errori
    errorsUsed: errorsUsedFromNav,
  } = route.params ?? {};
  const trialIndex = Number(trialIndexParam) || 0;
  const enigmaIndex = Number(enigmaIndexParam) || 0;

  const insets = useSafeAreaInsets();

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Stato API
  const [playable, setPlayable] = useState(null);
  const [gameStats, setGameStats] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!huntId) return;
    try {
      const [p, g] = await Promise.all([
        apiGetPlayable(huntId),
        treasureHuntGameId
          ? apiGetGameStats(treasureHuntGameId)
          : Promise.resolve(null),
      ]);
      setPlayable(p ?? null);
      setGameStats(g ?? null);
      ELOG("playable loaded:", {
        credits: p?.credits,
        creditsUsed: p?.creditsUsed,
        creditsRemaining: p?.creditsRemaining,
      });
      ELOG("gameStats loaded:", {
        errors: g?.errorsUsed ?? g?.totalErrors ?? g?.errors_count,
        hints: g?.hintsUsed ?? g?.totalHints ?? g?.hints_count,
      });
    } catch (e) {
      EERR("fetchAll failed:", e?.message || e);
    }
  }, [huntId, treasureHuntGameId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, [fetchAll])
  );

  /* ===== Credits total ===== */
  const totalStepsFromPlayable = useMemo(() => {
    const trials = Array.isArray(playable?.treasureTrials)
      ? playable.treasureTrials
      : [];
    const total = trials.reduce(
      (acc, t) => acc + (Array.isArray(t?.enigmas) ? t.enigmas.length : 0),
      0
    );
    return total > 0 ? total : null;
  }, [playable?.treasureTrials]);

  const creditsTotal = useMemo(() => {
    const apiCredits = pickNumber(playable?.credits);
    return (
      (Number.isFinite(apiCredits) && apiCredits > 0 && apiCredits) ||
      totalStepsFromPlayable ||
      4
    );
  }, [playable?.credits, totalStepsFromPlayable]);

  /* ===== Errori e aiuti: priorità RAM, poi API ===== */
  // Errori: priorità al valore passato dalla navigazione (subito dopo bump)
  const errorsUsedFromRoute = useMemo(() => {
    const n = Number(errorsUsedFromNav);
    return Number.isFinite(n) ? Math.max(0, n) : undefined;
  }, [errorsUsedFromNav]);

  // Errori: store locale in RAM (se non ho route e non ho stats)
  const storeErrors = useMemo(() => {
    const n = getErrorsForGame(treasureHuntGameId);
    const nn = Number(n);
    return Number.isFinite(nn) ? Math.max(0, nn) : undefined;
  }, [treasureHuntGameId]);

  // Errori dalle stats
  const statsErrors = useMemo(() => {
    const n = pickNumber(
      gameStats?.errorsUsed,
      gameStats?.totalErrors,
      gameStats?.errors_count
    );
    return Number.isFinite(n) ? Math.max(0, n) : undefined;
  }, [gameStats]);

  // Risoluzione finale errori
  const errorsUsed = useMemo(() => {
    if (errorsUsedFromRoute != null) {
      // Se ho sia route che stats, prendo il maggiore per evitare regressi
      if (statsErrors != null)
        return Math.max(errorsUsedFromRoute, statsErrors);
      return errorsUsedFromRoute;
    }
    if (statsErrors != null) return statsErrors;
    if (storeErrors != null) return storeErrors;
    return 0;
  }, [errorsUsedFromRoute, statsErrors, storeErrors]);

  // Aiuti: prima leggo lo store locale in RAM (aggiornamento immediato),
  // poi eventualmente le stats API
  const hintsFromStore = useMemo(() => {
    const n = getHintsForGame(treasureHuntGameId);
    const nn = Number(n);
    return Number.isFinite(nn) ? Math.max(0, nn) : undefined;
  }, [treasureHuntGameId]);

  const statsHints = useMemo(() => {
    const n = pickNumber(
      gameStats?.hintsUsed,
      gameStats?.totalHints,
      gameStats?.hints_count
    );
    return Number.isFinite(n) ? Math.max(0, n) : undefined;
  }, [gameStats]);

  const hintsUsed = useMemo(() => {
    if (hintsFromStore != null) return hintsFromStore;
    if (statsHints != null) return statsHints;
    return 0;
  }, [hintsFromStore, statsHints]);

  /* ===== Monete usate/rimaste ===== */
  const apiLeft = pickNumber(playable?.creditsRemaining);
  const apiUsed = pickNumber(playable?.creditsUsed);

  const usedCoins = useMemo(() => {
    // Se il backend fornisce "used", usalo
    if (Number.isFinite(apiUsed)) return clamp(apiUsed, 0, creditsTotal);

    // Altrimenti somma: errori (route/store/stats) + aiuti (store/stats)
    const sum = (Number(errorsUsed) || 0) + (Number(hintsUsed) || 0);
    return clamp(sum, 0, creditsTotal);
  }, [apiUsed, errorsUsed, hintsUsed, creditsTotal]);

  const creditsLeft = useMemo(() => {
    if (Number.isFinite(apiLeft)) return clamp(apiLeft, 0, creditsTotal);
    return clamp(creditsTotal - usedCoins, 0, creditsTotal);
  }, [apiLeft, creditsTotal, usedCoins]);

  /* ===== UI monete ===== */
  const [coinsRowW, setCoinsRowW] = useState(0);
  const coinMetrics = useMemo(() => {
    const total = Math.max(1, Number(creditsTotal) || 4);
    const w = Math.max(0, coinsRowW - 48);
    if (w <= 0) return { size: 34, gap: 10, total };
    const baseGap = Math.max(6, Math.min(14, Math.floor(w / (total * 10))));
    const size = Math.floor((w - (total - 1) * baseGap) / total);
    const clampedSize = Math.max(18, Math.min(40, size));
    return { size: clampedSize, gap: baseGap, total };
  }, [coinsRowW, creditsTotal]);

  /* ===== Retry ===== */
  const onRetry = useCallback(() => {
    ELOG("Retry → RESET stack: [HuntGame(clue), HuntGameEnigma(enigma)]");

    const clueParams = {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
    };

    const enigmaParams = {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
      clearAnswerOnFocus: true, // pulisce input
      errorsUsed: Number.isFinite(Number(errorsUsed))
        ? Number(errorsUsed)
        : undefined,
      fromErrorRetry: true,
    };

    navigation.reset({
      index: 1,
      routes: [
        { name: "HuntGame", params: clueParams }, // schermata indizio
        { name: "HuntGameEnigma", params: enigmaParams }, // schermata enigma
      ],
    });
  }, [
    navigation,
    huntId,
    trialIndex,
    enigmaIndex,
    treasureHuntGameId,
    errorsUsed,
  ]);

  return (
    <SafeAreaView
      style={[s.safe, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <View style={s.container}>
        {/* Sfondo rosso/verde in alto */}
        <Image
          source={require("../../../../../assets/images/RedGreenRoundBlur.png")}
          style={{
            position: "absolute",
            top: -200,
            left: -50,
            right: 0,
            width: "150%",
            height: 400 + insets.top,
            zIndex: 0,
          }}
          resizeMode="stretch"
          pointerEvents="none"
          accessibilityIgnoresInvertColors
        />

        {/* Sfondo rosso/verde in basso */}
        <Image
          source={require("../../../../../assets/images/RedGreenRoundBlur.png")}
          style={{
            position: "absolute",
            bottom: -200,
            left: -50,
            right: 0,
            width: "150%",
            height: 400 + insets.bottom,
            zIndex: 0,
          }}
          resizeMode="stretch"
          pointerEvents="none"
          accessibilityIgnoresInvertColors
        />

        <Text style={s.title} accessibilityRole="header">
          Risposta errata!
        </Text>

        <Image
          source={require("../../../../../assets/images/errorLogo.png")}
          style={s.logo}
          resizeMode="contain"
          accessibilityLabel="Errore: risposta errata"
          accessibilityIgnoresInvertColors
        />

        {/* BOX CREDITI dinamico */}
        <View style={s.creditsWrap}>
          <View style={s.creditsCardContainer}>
            <View style={s.creditsCard}>
              <View
                style={s.coinsRow}
                onLayout={({ nativeEvent }) => {
                  const w = nativeEvent?.layout?.width || 0;
                  if (w) setCoinsRowW(w);
                }}
              >
                {Array.from({ length: coinMetrics.total }).map((_, i) => {
                  const idxFromRight = coinMetrics.total - 1 - i;
                  const isFaded = idxFromRight < usedCoins; // sfuma da destra (monete usate)
                  const src = isFaded
                    ? require("../../../../../assets/images/coinFade.png")
                    : require("../../../../../assets/icons/moneta_arancione.png");
                  return (
                    <Image
                      key={i}
                      source={src}
                      style={[
                        s.coinImg,
                        {
                          width: coinMetrics.size,
                          height: coinMetrics.size,
                          marginRight:
                            i < coinMetrics.total - 1 ? coinMetrics.gap : 0,
                        },
                      ]}
                      resizeMode="contain"
                      accessibilityIgnoresInvertColors
                    />
                  );
                })}
              </View>
            </View>

            <View style={s.creditsPill}>
              <Text style={s.creditsPillText}>
                {creditsLeft}/{creditsTotal} Crediti
              </Text>
            </View>
          </View>
        </View>

        {/* AVVISO */}
        <View style={s.warningBox}>
          <Text style={s.warningText}>
            Fai attenzione! Ad ogni risposta errata ti verrà{"\n"}
            sottratto un credito in palio.{"\n"}
            Una volta terminati i crediti in palio puoi continuare la{"\n"}
            caccia al tesoro ma non riceverai alcun credito.
          </Text>
        </View>

        {/* BOTTONE RIPROVA */}
        <View style={s.retryWrap}>
          <GradientButtonRed title="Riprova" onPress={onRetry} />
        </View>
      </View>
    </SafeAreaView>
  );
}
