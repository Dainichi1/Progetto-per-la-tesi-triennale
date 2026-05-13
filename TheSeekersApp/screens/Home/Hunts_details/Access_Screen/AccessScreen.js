import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  SafeAreaView,
  View,
  ActivityIndicator,
  Text,
  Image,
  Dimensions,
  Pressable,
  Linking,
  Alert,
  BackHandler,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import axiosInstance from "../../../../services/axiosInstance";
import s from "./AccessScreen.styles";
import GradientButton from "../../../../components/GradientButton";
import {
  saveGameId,
  readGameId,
  resolveResumeTarget, // resume unificato (locale + API)
  isHuntEndPending, // check per salto diretto alla chiusura
} from "../Game/resume.storage";

export default function AccessScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const allowExitRef = useRef(false);

  const { huntId, playerId, latitude, longitude, huntTitle } =
    route.params ?? {};

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  // blocco back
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

  // helper locale: tappe completate (per ClosingMessage)
  const countCompletedForHunt = useCallback(async (hid) => {
    if (!hid) return 0;
    try {
      const prefix = `step_completed:${hid}:`;
      const keys = await AsyncStorage.getAllKeys();
      const huntKeys = keys.filter((k) => k.startsWith(prefix));
      if (!huntKeys.length) return 0;
      const entries = await AsyncStorage.multiGet(huntKeys);
      return entries.reduce((acc, [, v]) => (v === "1" ? acc + 1 : acc), 0);
    } catch {
      return 0;
    }
  }, []);

  // CTA Maps
  const label =
    data?.startingPositionName ??
    data?.startingLocationName ??
    "Posizione di partenza";
  const url =
    data?.startingPositionUrl ?? data?.startingLocationGoogleMapsUrl ?? "";

  const handlePress = async () => {
    if (!url) return;
    try {
      const can = await Linking.canOpenURL(url);
      if (can) await Linking.openURL(url);
      else Alert.alert("Impossibile aprire il link", url);
    } catch {
      Alert.alert("Errore apertura link", url);
    }
  };

  // Header menu
  const onPressHeaderIcon = useCallback(() => {
    if (!data) return;

    const startName =
      data?.startingPositionLabel ??
      data?.startingPositionName ??
      data?.startingPosition?.label ??
      data?.startingPosition?.name ??
      data?.startingLocationName ??
      data?.startingLocation?.name ??
      "";

    const candidates = [
      data?.durationInMinutes,
      data?.durationMinutes,
      data?.duration,
    ];
    const durationMinutes =
      candidates
        .map((v) => Number(v))
        .find((n) => Number.isFinite(n) && n > 0) ?? null;

    allowExitRef.current = true;
    navigation.navigate("HuntMenu", {
      huntId,
      title: data?.title ?? huntTitle ?? "",
      startingPositionLabel: startName,
      durationMinutes,
    });
  }, [data, huntTitle, navigation, huntId]);

  // Header options
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: data?.title ?? huntTitle ?? " ",
      headerTitleAlign: "center",
      headerBackTitleVisible: false,
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: { elevation: 0, shadowOpacity: 0, borderBottomWidth: 0 },
      headerLeft: () => null,
      headerRight: () => (
        <Pressable
          onPress={onPressHeaderIcon}
          hitSlop={10}
          style={s.headerIconBtn}
          accessibilityRole="button"
          accessibilityLabel="Apri menù"
        >
          <Image
            source={require("../../../../assets/images/start_binoculars.png")}
            style={s.headerIconImg}
            resizeMode="contain"
          />
        </Pressable>
      ),
    });
  }, [navigation, data, huntTitle, onPressHeaderIcon]);

  // Carica playable
  useEffect(() => {
    let alive = true;

    if (!huntId) {
      setLoading(false);
      setError("Parametro mancante: huntId.");
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setError("");

        // 🔁 PRIMO: se la caccia risulta già “end-pending”, salta direttamente
        const ended = await isHuntEndPending(huntId);
        if (ended) {
          const completedSteps = await countCompletedForHunt(huntId);
          if (!alive) return;
          allowExitRef.current = true;
          navigation.replace("ClosingMessage", {
            huntId,
            completedSteps,
          });
          return; // non caricare nemmeno il playable
        }

        const { data: json } = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`,
        );
        if (!alive) return;
        setData(json);
      } catch (e) {
        if (!alive) return;
        const msg =
          e?.response?.data?.title ||
          e?.response?.data?.message ||
          e?.message ||
          "Impossibile caricare i dettagli della caccia.";
        setError(msg);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [huntId, navigation, countCompletedForHunt]);

  // Entra nella caccia (priorità a END-PENDING → ClosingMessage)
  const onBottomCta = async () => {
    if (!data && !huntTitle) return;

    // 0) Se la caccia è già stata completata (end-pending) → vai SUBITO a ClosingMessage
    try {
      const ended = await isHuntEndPending(huntId);
      if (ended) {
        const completedSteps = await countCompletedForHunt(huntId);
        allowExitRef.current = true;
        navigation.navigate("ClosingMessage", {
          huntId,
          completedSteps,
        });
        return;
      }
    } catch (e) {
      console.log("Check end-pending fallito:", e?.message || e);
    }

    const startName =
      data?.startingPositionLabel ??
      data?.startingPositionName ??
      data?.startingPosition?.label ??
      data?.startingPosition?.name ??
      data?.startingLocationName ??
      data?.startingLocation?.name ??
      "";

    const candidates = [
      data?.durationInMinutes,
      data?.durationMinutes,
      data?.duration,
    ];
    const durationMinutes =
      candidates
        .map((v) => Number(v))
        .find((n) => Number.isFinite(n) && n > 0) ?? null;

    // 1) Start game se non esiste un gameId (best-effort)
    //    NB: in swagger spesso è PATCH /start/{id}. Qui manteniamo la tua logica "best-effort"
    //    ma ci assicuriamo SEMPRE di avere un gameId prima di entrare in HuntGame.
    try {
      const already = await readGameId(huntId);
      if (!already && huntId && playerId) {
        const { data: startData } = await axiosInstance.post(
          "/api/treasure-hunt-games/start",
          { treasureHuntId: huntId, playerId },
        );

        const newId = startData?.treasureHuntGameId ?? startData?.id ?? null;

        if (newId) {
          await saveGameId(huntId, newId);
        }
      }
    } catch (e) {
      console.log(
        "⚠️ Start game fallito o già esistente:",
        e?.response?.data || e?.message,
      );
    }

    // 2) Resume unificato (locale “prossimo step” → API). Se c’è, vai diretto al gioco
    try {
      const pos = await resolveResumeTarget(huntId, data);

      if (
        pos &&
        Number.isFinite(pos.trialIndex) &&
        Number.isFinite(pos.enigmaIndex)
      ) {
        const storedGameId = await readGameId(huntId);

        allowExitRef.current = true;
        navigation.navigate("HuntGame", {
          huntId,
          trialIndex: pos.trialIndex,
          enigmaIndex: pos.enigmaIndex,
          treasureHuntGameId: storedGameId ?? pos?.treasureHuntGameId ?? null,
        });
        return;
      }
    } catch (e) {
      console.log("Resume non disponibile:", e?.message || e);
    }

    // 3) Nessun resume → Introduzione
    allowExitRef.current = true;
    navigation.navigate("HuntIntroduction", {
      huntId,
      playerId,
      latitude,
      longitude,
      title: data?.title ?? huntTitle ?? "Introduzione",
      startingPositionLabel: startName,
      durationMinutes,
    });
  };

  const W = Dimensions.get("window").width;
  const size = Math.round(W * 1.25);

  return (
    <SafeAreaView style={s.safe}>
      {loading && (
        <View style={s.center}>
          <ActivityIndicator />
        </View>
      )}

      {!loading && error ? (
        <View style={s.center}>
          <Text style={s.error}>{error}</Text>
        </View>
      ) : null}

      {!loading && !error ? (
        <>
          <View style={s.content}>
            {/* immagine cerchi */}
            <View style={[s.graphicCenter, s.graphicRaised]}>
              <Image
                source={require("../../../../assets/images/TreCerchi.png")}
                style={[s.ringsImage, { width: size, height: size }]}
                resizeMode="contain"
              />

              {/* overlay con testo + bottone */}
              <View style={s.overlayCenter}>
                <Text style={s.questionText}>
                  Ti trovi nella posizione di partenza?
                </Text>

                <View style={s.ctaWrapper}>
                  <Pressable
                    onPress={handlePress}
                    android_ripple={{
                      color: "rgba(255,255,255,0.08)",
                      borderless: false,
                    }}
                    style={({ pressed }) => [
                      s.ctaButton,
                      pressed && s.ctaPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Apri posizione: ${label}`}
                    accessibilityHint="Si apre in Google Maps"
                  >
                    <Ionicons
                      name="location-outline"
                      size={20}
                      color="#FFFFFF"
                      style={s.ctaIcon}
                    />
                    <Text style={s.ctaText}>{label}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>

          {/* Bottone fisso in fondo */}
          <View style={[s.bottomBar, s.bottomBarRaised]}>
            <GradientButton title="Sì" onPress={onBottomCta} />
          </View>
        </>
      ) : null}
    </SafeAreaView>
  );
}
