// screens/Home/Hunts_details/ACacciaDiIndiziScreen.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  SafeAreaView,
  View,
  ScrollView,
  Image,
  ActivityIndicator,
  Text,
  StyleSheet,
  useWindowDimensions,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Location from "expo-location";

import axiosInstance from "../../../../services/axiosInstance";
import styles from "./ACacciaDiIndiziScreen.styles";
import Footer from "../../Play/Footer";
import InfoBoxes from "./InfoBoxes";
import InfoPills from "./InfoPills";
import InfoIntroBox from "./InfoIntroBox";
import StickyActionBar from "./StickyActionBar";
import { FOOTER_BAR_H, FOOTER_BLEED } from "../../Play/Footer.styles";

// opzionali: fallback locale utili per resume
import {
  idsToIndices,
  tryResumeWithApi,
  saveGameId,
} from "../Game/resume.storage";

/* ========== LOG ========== */
const HAPI = (...a) => console.log("[HISTORY][API]", ...a);
const HFLOW = (...a) => console.log("[HISTORY][FLOW]", ...a);
const log = (...args) => console.log("[HUNT DETAIL]", ...args);
const durLog = (...args) => console.log("[HUNT DETAIL][DUR]", ...args);

/* ========== URL helper ========== */
const BASE = "https://hub.theseekers.it";
const toFullUrl = (path) => {
  if (!path) return null;
  let url = String(path).trim();
  if (url.startsWith("//")) url = "https:" + url;
  if (!/^https?:\/\//i.test(url))
    url = BASE + (url.startsWith("/") ? "" : "/") + url;
  return encodeURI(url);
};

/* ========== Durata/prezzo helpers ========== */
const deriveDuration = (playable, detail) => {
  const rawH = Number(playable?.durationHours);
  const rawM = Number(playable?.durationMinutes);
  const hasH = Number.isFinite(rawH) && rawH > 0;
  const hasM = Number.isFinite(rawM) && rawM >= 0;

  const fallbackM = [
    detail?.durationMinutes,
    detail?.durationInMinutes,
    detail?.duration,
  ]
    .map((v) => Number(v))
    .find((n) => Number.isFinite(n) && n >= 0);

  let out = { durationHours: null, durationMinutes: null };
  if (hasM && !hasH) out = { durationHours: null, durationMinutes: rawM };
  else if (hasH && hasM) out = { durationHours: rawH, durationMinutes: rawM };
  else if (hasH && !hasM) out = { durationHours: rawH, durationMinutes: 0 };
  else if (!hasM && fallbackM != null)
    out = { durationHours: null, durationMinutes: fallbackM };

  durLog("→ derived:", out);
  return out;
};

const getNumericAmount = (price) => {
  if (price == null) return NaN;
  if (typeof price === "number") return price;
  if (typeof price === "string") {
    const n = Number(String(price).replace(",", ".").trim());
    return Number.isFinite(n) ? n : NaN;
  }
  if (typeof price === "object" && price?.amount != null) {
    return typeof price.amount === "number"
      ? price.amount
      : Number(String(price.amount).replace(",", "."));
  }
  return NaN;
};

/* ========== API: create free game ========== */
async function apiCreateFreeGame({ userId, treasureHuntId }) {
  const url = "/api/treasure-hunt-games/create-free";
  HAPI("POST", url, { userId, treasureHuntId });
  const res = await axiosInstance.post(url, null, {
    params: { userId, treasureHuntId },
    validateStatus: () => true,
  });
  HAPI("→ create-free status:", res.status, "data:", res.data);
  return res;
}

/* ========== COMPONENT ========== */
export default function ACacciaDiIndiziScreen() {
  const insets = useSafeAreaInsets();
  const SAFE_BOTTOM = Math.max(insets.bottom, 4);

  const route = useRoute();
  const navigation = useNavigation();
  const { width: screenW } = useWindowDimensions();

  const FOOTER_H = FOOTER_BAR_H;
  const EXTRA_GAP = 16;

  const { huntId, playerId: playerIdFromParams } = route.params || {};
  const playerId = useMemo(() => playerIdFromParams, [playerIdFromParams]);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [detail, setDetail] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [imgRatio, setImgRatio] = useState(16 / 9);
  const [coords, setCoords] = useState(null);
  const [locDenied, setLocDenied] = useState(false);
  const [playable, setPlayable] = useState(null);

  // altezza barra sticky (sia Gioca/Acquista che Riprendi)
  const [stickyH, setStickyH] = useState(90);

  /* ===== posizione ===== */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        let status = perm.status;
        if (status !== "granted") {
          const req = await Location.requestForegroundPermissionsAsync();
          status = req.status;
        }
        if (status !== "granted") {
          if (alive) {
            setLocDenied(true);
            setCoords(null);
          }
          return;
        }
        const last = await Location.getLastKnownPositionAsync();
        if (alive && last?.coords) {
          setCoords({
            latitude: last.coords.latitude,
            longitude: last.coords.longitude,
          });
        }
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          mayShowUserSettingsDialog: true,
        });
        if (alive && current?.coords) {
          setCoords({
            latitude: current.coords.latitude,
            longitude: current.coords.longitude,
          });
        }
      } catch (e) {
        if (alive) {
          setCoords(null);
          setLocDenied(true);
          log("Location error:", e?.message || e);
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  /* ===== playable ===== */
  useEffect(() => {
    let alive = true;
    if (!huntId) return;

    (async () => {
      try {
        const url = `/api/treasure-hunts/playable/${encodeURIComponent(
          huntId,
        )}`;
        const { data } = await axiosInstance.get(url);
        if (!alive) return;
        setPlayable(data ?? null);
      } catch (e) {
        if (!alive) return;
        setPlayable(null);
        console.log("[HUNT DETAIL] playable fetch err:", e?.message || e);
      }
    })();

    return () => {
      alive = false;
    };
  }, [huntId]);

  /* ===== detail (include lastTreasureHuntGameStatus, lastTreasureHuntGameId) ===== */
  useEffect(() => {
    let alive = true;

    if (!huntId || !playerId) {
      setLoading(false);
      setApiError("Parametri mancanti");
      return;
    }
    if (!coords && !locDenied) return; // aspetta fix

    setLoading(true);
    setApiError(null);

    const hasFix =
      Number.isFinite(coords?.latitude) && Number.isFinite(coords?.longitude);

    const params = {
      PlayerId: playerId,
      TreasureHuntId: huntId,
      ...(hasFix
        ? { Latitude: coords.latitude, Longitude: coords.longitude }
        : {}),
    };

    const url = "/api/treasure-hunts/detail";

    axiosInstance
      .get(url, { params })
      .then(({ data }) => {
        if (!alive) return;
        setDetail(data);
      })
      .catch((err) => {
        if (!alive) return;
        const msg =
          err?.response?.data?.title ||
          err?.response?.data?.message ||
          err?.message ||
          "Errore richiesta";
        setApiError(msg);
        setDetail(null);
      })
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [huntId, playerId, coords, locDenied]);

  const imageUri = toFullUrl(detail?.imagePath);
  useEffect(() => {
    if (!imageUri) return;
    Image.getSize(
      imageUri,
      (w, h) => {
        if (w && h) setImgRatio(w / h);
      },
      () => setImgRatio(16 / 9),
    );
  }, [imageUri]);

  /* ===== label distanza/luogo/durata ===== */
  const pickNumber = (...c) => {
    for (const v of c) {
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
    return null;
  };

  const formatDistanceTime = (d) => {
    if (!d) return null;

    const distStrDirect =
      typeof d?.distance === "string" && d.distance.trim()
        ? d.distance.trim()
        : null;
    const timeStrDirect =
      typeof d?.drivingTime === "string" && d.drivingTime.trim()
        ? d.drivingTime.trim()
        : null;
    if (distStrDirect || timeStrDirect) {
      return distStrDirect && timeStrDirect
        ? `${distStrDirect}, ${timeStrDirect}`
        : distStrDirect || timeStrDirect || "-";
    }

    const distKm = pickNumber(d?.distanceKm, d?.distanceInKm, d?.distance_km);
    const distM = pickNumber(
      d?.distanceMeters,
      d?.distanceInMeters,
      d?.distance_m,
    );
    const distFinalKm =
      distKm != null ? distKm : distM != null ? distM / 1000 : null;
    const distStr =
      distFinalKm != null ? `${Math.round(distFinalKm)} km` : null;

    const mins = pickNumber(
      d?.drivingInMins,
      d?.drivingTimeInMins,
      d?.drivingMinutes,
    );
    const secs = pickNumber(d?.drivingSeconds, d?.drivingTimeInSeconds);
    const minsFinal =
      mins != null ? mins : secs != null ? Math.round(secs / 60) : null;

    let timeStr = null;
    if (minsFinal != null) {
      const m = Math.max(0, minsFinal);
      const h = Math.floor(m / 60);
      const mm = m % 60;
      timeStr = h > 0 ? `${h}h ${mm}m` : `${mm}m`;
    }

    if (distStr && timeStr) return `${distStr}, ${timeStr}`;
    return distStr || timeStr || "-";
  };

  const formatLocation = (d) => {
    if (Array.isArray(d?.municipalities) && d.municipalities.length > 0) {
      return d.municipalities.join(", ");
    }
    return (
      d?.startingLocationName || d?.location || d?.firstMunicipality || "-"
    );
  };

  const distanceLabel = useMemo(
    () => (formatDistanceTime(detail) ?? "-").toString(),
    [detail],
  );
  const locationLabel = useMemo(
    () => (formatLocation(detail) ?? "-").toString(),
    [detail],
  );

  const { durationHours, durationMinutes } = useMemo(
    () => deriveDuration(playable, detail),
    [playable, detail],
  );

  /* ===== visibilità “Riprendi” corretta ===== */
  const lastStatus = (detail?.lastTreasureHuntGameStatus || "")
    .toString()
    .toLowerCase();
  const lastGameId = detail?.lastTreasureHuntGameId; // int

  const canResume = useMemo(
    () =>
      Boolean(
        lastGameId && (lastStatus === "purchased" || lastStatus === "started"),
      ),
    [lastStatus, lastGameId],
  );

  /* =========================
   * CTA
   * ========================= */
  const startFreeGame = useCallback(async () => {
    if (starting) return;
    HFLOW("Click Gioca su hunt FREE:", huntId, "player:", playerId);

    try {
      setStarting(true);
      if (!detail?.isFree) {
        HFLOW("Caccia non FREE: acquisto non gestito qui.");
        return;
      }

      const res = await apiCreateFreeGame({
        userId: playerId,
        treasureHuntId: huntId,
      });

      if (res.status >= 200 && res.status < 300) {
        HFLOW("create-free OK", res.data);

        // salva il gameId per eventuali resume successivi
        if (res?.data?.id != null) await saveGameId(huntId, res.data.id);

        navigation.navigate("HuntTutorial", {
          huntId,
          playerId,
          huntTitle: detail?.title,
          treasureHuntGameId: res?.data?.id,
        });
      } else {
        const msg =
          res?.data?.title ||
          res?.data?.message ||
          "Impossibile avviare la partita";
        setApiError(msg);
        HFLOW("create-free KO:", res.status, msg);
      }
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || "Errore rete";
      setApiError(msg);
      HFLOW("Errore create-free:", msg);
    } finally {
      setStarting(false);
    }
  }, [starting, huntId, playerId, detail?.isFree, detail?.title, navigation]);

  const onPressRiprendi = useCallback(async () => {
    try {
      const gameId = lastGameId;

      // ====== se non ho gameId, provo fallback ======
      if (!gameId) {
        HFLOW(
          "Riprendi: gameId assente nel detail → fallback tryResumeWithApi",
        );

        const fromApi = await tryResumeWithApi(huntId, playable).catch(
          () => null,
        );

        if (fromApi?.trialIndex != null && fromApi?.enigmaIndex != null) {
          HFLOW("Riprendi fallback OK (tryResumeWithApi)", fromApi);

          navigation.navigate("HuntGame", {
            huntId,
            trialIndex: fromApi.trialIndex,
            enigmaIndex: fromApi.enigmaIndex,
            treasureHuntGameId: fromApi?.treasureHuntGameId ?? null,
          });
          return;
        }

        if (detail?.isFree) return startFreeGame();
        return;
      }

      // ====== ho gameId: chiamo resume e navigo SEMPRE passando treasureHuntGameId ======
      HFLOW("Riprendi: uso gameId", gameId);

      const { data: resume } = await axiosInstance.get(
        `/api/treasure-hunt-games/resume/${encodeURIComponent(gameId)}`,
      );

      let trialIndex = 0;
      let enigmaIndex = 0;

      const trialId =
        resume?.currentTrialId ??
        resume?.trialId ??
        resume?.nextTrialId ??
        null;

      const enigmaId =
        resume?.currentEnigmaId ??
        resume?.enigmaId ??
        resume?.nextEnigmaId ??
        null;

      if ((trialId != null || enigmaId != null) && playable) {
        const idx = idsToIndices(playable, trialId, enigmaId);
        trialIndex = idx.trialIndex;
        enigmaIndex = idx.enigmaIndex;
      } else if (
        Number.isFinite(resume?.trialIndex) &&
        Number.isFinite(resume?.enigmaIndex)
      ) {
        trialIndex = Math.max(0, Math.floor(resume.trialIndex));
        enigmaIndex = Math.max(0, Math.floor(resume.enigmaIndex));
      }

      HFLOW("NAV ▶ HuntGame (resume)", {
        huntId,
        trialIndex,
        enigmaIndex,
        treasureHuntGameId: gameId,
      });

      navigation.navigate("HuntGame", {
        huntId,
        trialIndex,
        enigmaIndex,
        treasureHuntGameId: gameId,
      });
    } catch (e) {
      HFLOW("Riprendi errore, fallback:", e?.message || e);

      if (detail?.isFree) {
        return startFreeGame();
      }

      navigation.navigate("HuntTutorial", {
        huntId,
        playerId,
        huntTitle: detail?.title,
      });
    }
  }, [
    lastGameId,
    huntId,
    playable,
    detail?.isFree,
    detail?.title,
    playerId,
    startFreeGame,
    navigation,
  ]);

  const isPaid =
    detail?.isFree === false &&
    Number.isFinite(getNumericAmount(detail?.price)) &&
    getNumericAmount(detail?.price) > 0;

  // 👉 il contenuto ora riserva sempre spazio alla sticky bar (sia Riprendi che Gioca/Acquista)
  const bottomPad =
    Math.max(insets.bottom, 16) + FOOTER_H + stickyH + EXTRA_GAP;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#FFFFFF", "#DDDDDD"]}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Header compatto */}
        <View style={[styles.headerRow, { paddingTop: insets.top }]}>
          <Pressable
            style={styles.backBtn}
            onPress={() => navigation.navigate("Main")}
            hitSlop={10}
          >
            <Image
              source={require("../../../../assets/icons/leftArrow.png")}
              style={styles.backArrowIcon}
              resizeMode="contain"
            />
          </Pressable>

          <Text numberOfLines={1} style={styles.headerTitle}>
            Dettagli caccia al tesoro
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
          scrollIndicatorInsets={{ bottom: bottomPad }}
          showsVerticalScrollIndicator={false}
        >
          {/* BOX immagine */}
          <View style={styles.heroCard}>
            {loading ? (
              <ActivityIndicator style={{ padding: 24 }} />
            ) : apiError ? (
              <View style={{ padding: 16 }}>
                <Text style={{ textAlign: "center" }}>
                  {apiError || "Impossibile caricare i dettagli"}
                </Text>
              </View>
            ) : (
              <Image
                source={
                  imageUri
                    ? { uri: imageUri, cache: "force-cache" }
                    : require("../../../../assets/images/castle.png")
                }
                style={[styles.heroImage, { aspectRatio: imgRatio }]}
                resizeMode="contain"
              />
            )}
          </View>

          {/* Titolo */}
          {!loading && !apiError && (
            <Text style={styles.detailTitle}>
              {detail?.title ?? "Titolo non disponibile"}
            </Text>
          )}

          {/* Pillole info */}
          {!loading && !apiError && (
            <View style={styles.pillsRow}>
              <View
                style={[
                  styles.pillLeft,
                  {
                    maxWidth: Math.floor(
                      Math.max(0, screenW - 32 - 16 - 12) * 0.42,
                    ),
                  },
                ]}
              >
                <Image
                  source={require("../../../../assets/icons/car.png")}
                  style={styles.pillIconImg}
                  resizeMode="contain"
                />
                <Text
                  style={styles.pillTextLeft}
                  numberOfLines={1}
                  ellipsizeMode="clip"
                  adjustsFontSizeToFit
                  minimumFontScale={0.9}
                >
                  {distanceLabel}
                </Text>
              </View>

              <View style={styles.pillRight}>
                <Ionicons
                  name="location-outline"
                  size={20}
                  color="#A9F24A"
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={styles.pillTextRight}
                  numberOfLines={1}
                  ellipsizeMode="clip"
                  adjustsFontSizeToFit
                  minimumFontScale={0.78}
                >
                  {locationLabel}
                </Text>
              </View>
            </View>
          )}

          <View style={{ height: 16 }} />

          {/* Box sotto */}
          {!loading && !apiError && detail && (
            <>
              <InfoBoxes credits={detail?.credits ?? 0} />

              <InfoPills
                isFree={Boolean(detail?.isFree)}
                price={detail?.price ?? detail?.formattedPrice ?? null}
                durationHours={durationHours}
                durationMinutes={durationMinutes}
                difficultyLevel={
                  detail?.difficultyLevel ?? detail?.difficulty ?? null
                }
                isAccessible={detail?.isAccessible}
              />

              <InfoIntroBox
                description={detail?.description}
                startingLocationName={detail?.startingLocationName}
                startingLocationGoogleMapsUrl={
                  detail?.startingLocationGoogleMapsUrl
                }
              />
              {/* ⬇️ niente più bottone Riprendi qui dentro */}
            </>
          )}
        </ScrollView>

        {/* StickyActionBar in basso:
            - se POSSO riprendere → CTA fissa "Riprendi" (senza box costo)
            - altrimenti → CTA "Gioca/Acquista" (con box costo) */}
        {canResume ? (
          <StickyActionBar
            hideLeft
            ctaLabel="Riprendi"
            onPressCta={onPressRiprendi}
            footerHeight={FOOTER_BAR_H}
            extraBottom={FOOTER_BLEED}
            safeBottom={SAFE_BOTTOM}
            paddingV={22}
            onHeightChange={setStickyH}
          />
        ) : !loading && detail ? (
          <StickyActionBar
            labelLeft="Costo"
            isFree={detail?.isFree}
            price={detail?.price}
            ctaLabel={starting ? "Avvio…" : isPaid ? "Acquista" : "Gioca"}
            onPressCta={
              starting ? undefined : isPaid ? () => {} : startFreeGame
            }
            footerHeight={FOOTER_BAR_H}
            extraBottom={FOOTER_BLEED}
            safeBottom={SAFE_BOTTOM}
            paddingV={22}
            onHeightChange={setStickyH}
          />
        ) : null}

        <Footer
          activeTab="play"
          setActiveTab={(tab) => {
            if (tab === "play") return;
            const target =
              tab === "portfolio"
                ? "WalletScreen"
                : tab === "profile"
                  ? "ProfileScreen"
                  : "Main";
            navigation.navigate(target);
          }}
        />
      </View>
    </SafeAreaView>
  );
}
