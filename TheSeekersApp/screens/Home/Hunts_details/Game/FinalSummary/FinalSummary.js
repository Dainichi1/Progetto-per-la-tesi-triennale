import React, {
  useLayoutEffect,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  Dimensions,
  BackHandler,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import axiosInstance from "../../../../../services/axiosInstance";
import GradientButton from "../../../../../components/GradientButton";
import s from "./FinalSummary.styles";
import { resetLocalProgressForHunt } from "../resume.storage";

import { getLastGameId } from "../gameId.store";

/* ========================= LOG ========================= */
const SLOG = (...a) => console.log("[SUMMARY]", ...a);
const SERR = (...a) => console.log("[SUMMARY][ERR]", ...a);

/* ========================= UI: Crediti vinti ========================= */
function CreditsWonBox({ credits = 0, scale = 1 }) {
  const creditsText = String(Number.isFinite(+credits) ? +credits : 0);
  const BOX_WIDTH = 260 * scale;
  const BOX_MIN_H = 120 * scale;
  const NUMBER_SIZE = 96 * scale;
  const NUMBER_LINE = 100 * scale;
  const NUMBER_BOTTOM = 16 * scale;
  const COIN_SIZE = 110 * scale;
  const COIN_BOTTOM = -22 * scale;
  const RADIUS = 16 * scale;

  return (
    <View
      style={{
        marginTop: 6 * scale,
        paddingHorizontal: 12 * scale,
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: BOX_WIDTH,
          maxWidth: "100%",
          backgroundColor: "#FFFFFF",
          borderRadius: RADIUS,
          padding: 12 * scale,
          borderWidth: 1,
          borderColor: "#E8E8EE",
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 8 * scale,
          shadowOffset: { width: 0, height: 4 * scale },
          elevation: 3,
          minHeight: BOX_MIN_H,
          position: "relative",
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: 8 * scale,
        }}
      >
        <Text
          style={{
            fontSize: 12 * scale,
            fontFamily: "DMSans-SemiBold",
            color: "#0A0A0A",
            alignSelf: "flex-start",
            marginBottom: 4 * scale,
          }}
          numberOfLines={1}
        >
          Crediti vinti
        </Text>

        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            bottom: NUMBER_BOTTOM,
            left: 0,
            right: 0,
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2,
          }}
        >
          <MaskedView
            maskElement={
              <Text
                style={{
                  fontFamily: "DMSans-Bold",
                  fontSize: NUMBER_SIZE,
                  lineHeight: NUMBER_LINE,
                  textAlign: "center",
                  includeFontPadding: false,
                }}
              >
                {creditsText}
              </Text>
            }
          >
            <LinearGradient
              colors={["#E8C88F", "#A86A2F", "#6B3F16"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{ alignItems: "center", justifyContent: "center" }}
            >
              <Text
                style={{
                  fontFamily: "DMSans-Bold",
                  fontSize: NUMBER_SIZE,
                  lineHeight: NUMBER_LINE,
                  textAlign: "center",
                  includeFontPadding: false,
                  opacity: 0,
                }}
              >
                {creditsText}
              </Text>
            </LinearGradient>
          </MaskedView>
        </View>

        <Image
          source={require("../../../../../assets/icons/orange_credit.png")}
          style={{
            position: "absolute",
            bottom: COIN_BOTTOM,
            alignSelf: "center",
            width: COIN_SIZE,
            height: COIN_SIZE,
          }}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}

/* ========================= UI: Cerchio errori ========================= */
function ErrorsCircle({ errors = 0, scale = 1, label = "Errori effettuati" }) {
  const errorsText = String(Number.isFinite(+errors) ? +errors : 0);
  const SIZE = 90 * scale;

  return (
    <View style={{ marginTop: 8 * scale, alignItems: "center" }}>
      <View
        style={{
          width: SIZE,
          height: SIZE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={require("../../../../../assets/icons/cerchio_arancione.png")}
          style={{ width: "100%", height: "100%" }}
          resizeMode="contain"
        />
        <Text
          style={{
            position: "absolute",
            fontFamily: "DMSans-Bold",
            fontSize: 24 * scale,
            color: "#000000",
            textAlign: "center",
          }}
        >
          {errorsText}
        </Text>
      </View>

      <Text
        style={{
          marginTop: 4 * scale,
          fontSize: 12 * scale,
          fontFamily: "DMSans-SemiBold",
          color: "#0A0A0A",
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

/* ========================= helpers ========================= */
const pickNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const deriveDurationHM = (playable, fallbackList = []) => {
  const h = pickNum(playable?.durationHours);
  const m = pickNum(playable?.durationMinutes);
  const fb = fallbackList.map(pickNum).find((n) => n != null);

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

const hintsUsedKey = (id) => `hints_used:${String(id ?? "no-th")}`;
const errorsUsedKey = (id) => `errors_used:${String(id ?? "no-th")}`;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const safeNum = (v, d = null) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

/* ========================= COMPONENT ========================= */
export default function FinalSummary({
  navigation: navProp,
  route: routeProp,
}) {
  const navigation = navProp ?? useNavigation();
  const params = routeProp?.params ?? useRoute().params ?? {};
  const insets = useSafeAreaInsets();
  const allowExitRef = useRef(false);

  const {
    huntId: huntIdParam,
    treasureHuntGameId: thgIdParam,
    title: titleParam,
    startingPositionLabel: startingPosParam,
    startingLocationName: startingLocParam,
    durationMinutes: durationParam,
    totalSteps: totalStepsParam,
    credits: creditsTotalParam,
    creditsRemaining: creditsRemainingParam,
    creditsUsed: creditsUsedParam,
  } = params ?? {};

  const huntId =
    huntIdParam ??
    params?.id ??
    params?.treasureHuntId ??
    params?.treasureHunt?.id ??
    null;

  // 1) risolvo il THG ID con priorità: route → store RAM
  const thgFromRoute =
    Number.isFinite(+thgIdParam) && +thgIdParam > 0 ? +thgIdParam : null;
  const thgFromStore =
    Number.isFinite(+getLastGameId(huntId)) && +getLastGameId(huntId) > 0
      ? +getLastGameId(huntId)
      : null;

  const initialThgId = thgFromRoute ?? thgFromStore ?? null;

  const [apiData, setApiData] = useState(null);
  const [thgId, setThgId] = useState(initialThgId);
  const [gameStats, setGameStats] = useState(null);

  const [errorsTotal, setErrorsTotal] = useState(0);
  const [hintsTotal, setHintsTotal] = useState(0);
  const [creditsWon, setCreditsWon] = useState(0);
  const [creditsTotal, setCreditsTotal] = useState(4);

  /* ---- boot log ---- */
  useEffect(() => {
    SLOG("BOOT ▶ params", {
      huntId,
      thgIdParam,
      thgFromRoute,
      thgFromStore,
      initialThgId,
      titleParam,
      startingPosParam,
      startingLocParam,
      durationParam,
      totalStepsParam,
      creditsTotalParam,
      creditsRemainingParam,
      creditsUsedParam,
    });
    if (!initialThgId) {
      SERR(
        "THG ID non risolto (né route né store). Userò solo fallback locali → 0 errori/aiuti finché non arriva un ID valido.",
      );
    }
  }, []); // mount only

  /* ---- blocco back ---- */
  useFocusEffect(
    useCallback(() => {
      allowExitRef.current = false;
      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return;
        e.preventDefault();
      });
      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true,
      );
      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation]),
  );

  /* ---- header ---- */
  useLayoutEffect(() => {
    navigation?.setOptions?.({
      headerShown: false,
      gestureEnabled: false,
      headerBackVisible: false,
      headerLeft: () => null,
    });
  }, [navigation]);

  /* ---- fetch playable ---- */
  useEffect(() => {
    let alive = true;
    if (!huntId) return;
    (async () => {
      try {
        SLOG("API ▶ GET playable", { huntId });
        const { data } = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`,
        );
        if (!alive) return;
        setApiData(data ?? null);
        SLOG("API ◀ playable ✓ snapshot", {
          title: data?.title,
          credits: data?.credits,
          creditsRemaining: data?.creditsRemaining,
          creditsUsed: data?.creditsUsed,
          durationHours: data?.durationHours,
          durationMinutes: data?.durationMinutes,
        });
      } catch (e) {
        SERR("playable fetch err:", e?.message || e);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  /* ---- fetch stats (server) appena ho un thgId valido (>0) ---- */
  useEffect(() => {
    let alive = true;
    const id = Number.isFinite(+thgId) && +thgId > 0 ? +thgId : null;
    if (!id) {
      SERR("STATS ▶ skip (thgId nullo/≤0)", { thgId });
      return;
    }
    (async () => {
      try {
        SLOG("API ▶ GET /detail", { id });
        const r1 = await axiosInstance.get(
          `/api/treasure-hunt-games/detail/${encodeURIComponent(id)}`,
          { validateStatus: () => true },
        );
        if (!alive) return;

        SLOG("API ◀ /detail status", r1?.status);
        if (r1?.status === 200) {
          setGameStats(r1.data ?? null);
          SLOG("API ◀ /detail ✓ payload", r1.data);
          return;
        }

        SLOG("API ▶ GET /:id (fallback)", { id });
        const r2 = await axiosInstance.get(
          `/api/treasure-hunt-games/${encodeURIComponent(id)}`,
        );
        if (!alive) return;
        setGameStats(r2.data ?? null);
        SLOG("API ◀ /:id ✓ payload", r2.data);
      } catch (e) {
        SERR("game stats fetch err:", e?.message || e);
      }
    })();
    return () => {
      alive = false;
    };
  }, [thgId]);

  /* ---- fallback locale: letture ---- */
  const readHintsUsedLocal = useCallback(async (id) => {
    try {
      const keysToTry = [hintsUsedKey(id), hintsUsedKey(undefined)];
      let maxVal = 0;
      for (const k of keysToTry) {
        const v = await AsyncStorage.getItem(k);
        const n = Number(v);
        if (Number.isFinite(n) && n > maxVal) maxVal = n;
      }
      return maxVal;
    } catch {
      return 0;
    }
  }, []);
  const readErrorsUsedLocal = useCallback(async (id) => {
    try {
      const keysToTry = [errorsUsedKey(id), errorsUsedKey(undefined)];
      let maxVal = 0;
      for (const k of keysToTry) {
        const v = await AsyncStorage.getItem(k);
        const n = Number(v);
        if (Number.isFinite(n) && n > maxVal) maxVal = n;
      }
      return maxVal;
    } catch {
      return 0;
    }
  }, []);

  /* ---- crediti totali (base) ---- */
  const computeCreditsTotal = useCallback(() => {
    const api = Number(apiData?.credits);
    const fromParam = Number(creditsTotalParam);
    const fromSteps = Number(totalStepsParam);
    const base =
      (Number.isFinite(api) && api > 0 && api) ||
      (Number.isFinite(fromParam) && fromParam > 0 && fromParam) ||
      (Number.isFinite(fromSteps) && fromSteps > 0 && fromSteps) ||
      4;

    SLOG("CREDITS BASE ▶ pick", {
      fromPlayableCredits: apiData?.credits,
      fromParamCredits: creditsTotalParam,
      fromSteps: totalStepsParam,
      chosen: base,
    });
    return base;
  }, [apiData?.credits, creditsTotalParam, totalStepsParam]);

  /* ---- recompute totals ---- */
  const recomputeTotals = useCallback(async () => {
    const totalCredits = computeCreditsTotal();

    const srvErrors = safeNum(
      gameStats?.totalErrors ?? gameStats?.errors ?? gameStats?.errors_count,
      null,
    );
    const srvHints = safeNum(
      gameStats?.totalHintUsed ??
        gameStats?.hintsUsed ??
        gameStats?.hints_count,
      null,
    );

    let totalErrors = 0;
    let totalHints = 0;
    let source = "server";

    if (srvErrors != null || srvHints != null) {
      totalErrors = Math.max(0, srvErrors ?? 0);
      totalHints = Math.max(0, srvHints ?? 0);
      SLOG("TOTALS ▶ from server", { totalErrors, totalHints, raw: gameStats });
    } else {
      // fallback locale SOLO se ho un id valido (>0), altrimenti darebbe sempre 0
      const id = Number.isFinite(+thgId) && +thgId > 0 ? +thgId : null;
      if (id) {
        const localErr = await readErrorsUsedLocal(id);
        const localHint = await readHintsUsedLocal(id);
        totalErrors = Math.max(0, localErr);
        totalHints = Math.max(0, localHint);
        source = "local";
        SLOG("TOTALS ▶ from local", { thgId: id, totalErrors, totalHints });
      } else {
        source = "none";
        SERR("TOTALS ▶ nessuna fonte disponibile: thgId mancante");
      }
    }

    const won = clamp(
      totalCredits - (totalErrors + totalHints),
      0,
      totalCredits,
    );

    setCreditsTotal(totalCredits);
    setErrorsTotal(totalErrors);
    setHintsTotal(totalHints);
    setCreditsWon(won);

    const apiLeft = safeNum(apiData?.creditsRemaining, null);
    const apiUsed = safeNum(apiData?.creditsUsed, null);
    const apiDerivedLeft =
      apiLeft != null
        ? apiLeft
        : apiUsed != null
          ? clamp(totalCredits - apiUsed, 0, totalCredits)
          : null;

    SLOG("UI TOTALS ✓", {
      source,
      creditsTotal: totalCredits,
      errorsTotal: totalErrors,
      hintsTotal: totalHints,
      creditsWon: won,
      playableCreditsRemaining: apiData?.creditsRemaining,
      playableCreditsUsed: apiData?.creditsUsed,
      playableDerivedLeft: apiDerivedLeft,
      breakdown: `${totalCredits} - (${totalErrors} + ${totalHints}) = ${won}`,
    });

    if (apiDerivedLeft != null && apiDerivedLeft !== won) {
      SERR("DISCREPANZA crediti vinti vs playable", {
        computedWon: won,
        playableLeft: apiDerivedLeft,
      });
    }
  }, [
    computeCreditsTotal,
    gameStats?.totalErrors,
    gameStats?.errors,
    gameStats?.errors_count,
    gameStats?.totalHintUsed,
    gameStats?.hintsUsed,
    gameStats?.hints_count,
    readErrorsUsedLocal,
    readHintsUsedLocal,
    thgId,
    apiData?.creditsRemaining,
    apiData?.creditsUsed,
  ]);

  useEffect(() => {
    recomputeTotals();
  }, [recomputeTotals, apiData, gameStats, thgId]);

  /* ---- UI meta ---- */
  const displayTitle = (apiData?.title ?? titleParam ?? "").trim();
  const startingLabel = (
    apiData?.startingPositionLabel ??
    apiData?.startingPosition?.label ??
    apiData?.startingPositionName ??
    apiData?.startingPosition?.name ??
    apiData?.startingLocationName ??
    apiData?.startingLocation?.name ??
    startingPosParam ??
    startingLocParam ??
    ""
  ).trim();

  const { h: durH, m: durM } = useMemo(
    () =>
      deriveDurationHM(apiData, [
        apiData?.durationMinutes,
        apiData?.durationInMinutes,
        apiData?.duration,
        durationParam,
      ]),
    [apiData, durationParam],
  );
  const durationLabel = formatDurationLabel({ h: durH, m: durM });

  const { height } = Dimensions.get("window");
  const scale = useMemo(() => Math.min(1, height / 760), [height]);
  const imageSize = Math.round(200 * scale);
  const diaryBtnWidth = Math.max(110, Math.round(130 * scale));

  const onPressDiary = useCallback(() => {
    allowExitRef.current = true;
    navigation?.navigate?.("DiaryScreen", { huntId });
  }, [navigation, huntId]);

  const onPressNext = useCallback(async () => {
    allowExitRef.current = true;
    try {
      if (huntId) await resetLocalProgressForHunt(huntId);
    } catch {}
    navigation?.navigate?.("ComplimentScreen", {
      huntId,
      treasureHuntGameId: thgId,
    });
  }, [navigation, huntId, thgId]);

  return (
    <SafeAreaView style={s.safe}>
      <View
        style={[
          s.container,
          {
            paddingTop: insets.top + Math.max(10, 16 * scale),
            paddingBottom: Math.max(6, 10 * scale) + insets.bottom,
          },
        ]}
      >
        {/* sfondo */}
        <Image
          source={require("../../../../../assets/images/GreenRoundBlur2.png")}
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
        <Image
          source={require("../../../../../assets/images/GreenRoundBlur2.png")}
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

        {/* header + info */}
        <View style={s.topWrap}>
          <View style={[s.row, { paddingTop: Math.max(4, 8 * scale) }]}>
            <View style={s.leftCol}>
              {!!displayTitle && (
                <Text
                  style={[s.title, { marginBottom: 2 * scale }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {displayTitle}
                </Text>
              )}
              {!!startingLabel && (
                <Text
                  style={[s.subtitle, { marginBottom: 4 * scale }]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {startingLabel}
                </Text>
              )}
              {!!durationLabel && (
                <Text style={s.meta} numberOfLines={1}>
                  {durationLabel}
                </Text>
              )}
            </View>

            <GradientButton
              title="Diario"
              onPress={onPressDiary}
              style={[s.diaryButton, { width: diaryBtnWidth }]}
              rightIcon={require("../../../../../assets/icons/diary.png")}
              textStyle={{ fontSize: 16 * scale }}
              iconStyle={{ width: 22 * scale, height: 22 * scale }}
            />
          </View>

          <View
            style={[
              s.sectionBelowHeader,
              { marginTop: Math.max(24, 40 * scale) },
            ]}
          >
            <View style={[s.imageWrap, { paddingTop: 0 }]}>
              <Image
                source={require("../../../../../assets/icons/IconLevel8.png")}
                style={{ width: imageSize, height: imageSize }}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            </View>

            {/* Crediti vinti = totali - (errori + aiuti) */}
            <CreditsWonBox credits={creditsWon} scale={scale} />

            {/* Errori TOTALI */}
            <ErrorsCircle errors={errorsTotal} scale={scale} />

            {/* Aiuti usati */}
            <View style={{ alignItems: "center", marginTop: 12 * scale }}>
              <Text
                style={{
                  fontSize: 12 * scale,
                  fontFamily: "DMSans-SemiBold",
                  color: "#0A0A0A",
                }}
              >
                Aiuti usati:{" "}
                <Text style={{ fontFamily: "DMSans-Bold" }}>{hintsTotal}</Text>
              </Text>
            </View>

            {/* Breakdown per debug + THG ID */}
            <View style={{ alignItems: "center", marginTop: 8 * scale }}>
              <Text
                style={{
                  fontSize: 12 * scale,
                  fontFamily: "DMSans-Regular",
                  color: "#444",
                }}
              ></Text>
            </View>

            <View style={{ alignItems: "center", marginTop: 6 }}>
              <Text
                style={{
                  fontSize: 11 * scale,
                  fontFamily: "DMSans-Regular",
                  color: "#888",
                }}
              ></Text>
            </View>
          </View>
        </View>

        {/* bottone */}
        <View style={[s.buttonWrap, { marginBottom: Math.max(8, 12 * scale) }]}>
          <GradientButton title="Avanti" onPress={onPressNext} />
        </View>
      </View>
    </SafeAreaView>
  );
}
