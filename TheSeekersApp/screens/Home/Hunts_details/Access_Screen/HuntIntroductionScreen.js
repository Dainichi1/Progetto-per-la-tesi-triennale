// screens/Home/Hunts_details/Access_Screen/HuntIntroductionScreen.js
import React, { useEffect, useCallback, useState, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  ActivityIndicator,
  ImageBackground,
  Alert,
  BackHandler,
  Pressable,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

// ✅ PATH CORRETTO verso la root services
import axiosInstance from "../../../../services/axiosInstance";

import s from "./HuntIntroductionScreen.styles";
import GradientButton from "../../../../components/GradientButton";

// ✅ API per reset errori
import { apiUpdateErrorsAbsolute } from "../Game/ErrorScreen/errors.api";

// ✅ Store in-memory per condividere il treasureHuntGameId tra schermate
import { setLastGameId } from "../Game/gameId.store";

// ✅ Persistenza su storage (evita perdita id dopo reload/app restart)
import { saveGameId } from "../Game/resume.storage";

/* =========================
 * LOG HELPERS
 * ========================= */
const HLOG = (...a) => console.log("[INTRO]", ...a);
const HERR = (...a) => console.log("[INTRO][ERR]", ...a);

/** Helpers API */
async function apiGetHuntDetail({ playerId, huntId }) {
  const params = { PlayerId: playerId, TreasureHuntId: huntId };
  HLOG("API ▶ GET /api/treasure-hunts/detail", params);
  const res = await axiosInstance.get("/api/treasure-hunts/detail", { params });
  HLOG("API ◀ /detail", res?.status);
  return res;
}

async function apiStartTreasureHuntGame(treasureHuntGameId) {
  const url = `/api/treasure-hunt-games/start/${encodeURIComponent(
    treasureHuntGameId,
  )}`;
  HLOG("API ▶ PATCH", url);
  const res = await axiosInstance.patch(url, null, {
    validateStatus: () => true,
  });
  HLOG("API ◀ /start status:", res?.status);
  return res;
}

/**
 * Valida che lo status sia riprendibile (evita di pescare sessioni completed/invalid).
 * In base al tuo dettaglio screen precedente, i valori usati sono "purchased" e "started".
 */
function isResumableStatus(status) {
  const s = String(status || "").toLowerCase();
  return s === "purchased" || s === "started";
}

export default function HuntIntroductionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const allowExitRef = useRef(false);

  // params dalla rotta
  const {
    huntId,
    playerId,
    treasureHuntGameId: thgIdFromParams,
    welcomeMessage: welcomeFromParams,
  } = route.params ?? {};

  const [welcomeMessage, setWelcomeMessage] = useState(
    typeof welcomeFromParams === "string" ? welcomeFromParams : "",
  );
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  // stato locale: id sessione
  const [treasureHuntGameId, setTreasureHuntGameId] = useState(
    thgIdFromParams ?? null,
  );

  /* ===== blocco back ===== */
  useFocusEffect(
    useCallback(() => {
      allowExitRef.current = false;

      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return;
        e.preventDefault();
        HLOG("Back/Pop bloccato su Introduzione");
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

  /**
   * Garantisce un treasureHuntGameId valido:
   * 1) usa lo state/params
   * 2) fallback su /treasure-hunts/detail (con check status)
   * e se lo ottiene lo persiste sia in RAM che su storage.
   */
  const ensureTreasureHuntGameId = useCallback(async () => {
    let thgId = treasureHuntGameId ?? thgIdFromParams ?? null;

    if (Number(thgId) > 0) {
      const n = Number(thgId);
      // hardening: persisto sempre (non è costoso, evita edge case)
      try {
        setLastGameId(huntId, n);
        await saveGameId(huntId, n);
      } catch (e) {
        HERR("Persist id (ensure) fallito:", e?.message || e);
      }
      return n;
    }

    if (!playerId || !huntId) return null;

    const { data } = await apiGetHuntDetail({ playerId, huntId });

    const status = data?.lastTreasureHuntGameStatus;
    const candidate = data?.lastTreasureHuntGameId ?? data?.treasureHuntGameId;

    HLOG("ensure: /detail →", {
      candidate,
      lastTreasureHuntGameStatus: status,
    });

    // ✅ validazione status riprendibile
    if (!candidate || !isResumableStatus(status)) {
      return null;
    }

    const n = Number(candidate);
    if (!Number.isFinite(n) || n <= 0) return null;

    setTreasureHuntGameId(n);

    // ✅ persist in RAM + storage
    try {
      setLastGameId(huntId, n);
      await saveGameId(huntId, n);
      HLOG("ensure: id persistito (RAM + storage):", n);
    } catch (e) {
      HERR("Persist id (detail) fallito:", e?.message || e);
    }

    return n;
  }, [treasureHuntGameId, thgIdFromParams, playerId, huntId]);

  // Header menu
  const onPressHeaderIcon = useCallback(async () => {
    allowExitRef.current = true;
    try {
      const thgId = await ensureTreasureHuntGameId();

      HLOG("Tap header icon → HuntMenu", {
        huntId,
        playerId,
        treasureHuntGameId: thgId,
      });

      navigation.navigate("HuntMenu", {
        huntId,
        playerId,
        treasureHuntGameId: thgId ?? undefined,
        // (opzionale) errorsUsed: lo gestisci con store in-memory/route
        errorsUsed: undefined,
      });
    } catch (e) {
      HERR("Header: errore ricavo thgId:", e?.message || e);
      navigation.navigate("HuntMenu", {
        huntId,
        playerId,
        treasureHuntGameId: treasureHuntGameId ?? thgIdFromParams ?? undefined,
      });
    }
  }, [
    navigation,
    huntId,
    playerId,
    ensureTreasureHuntGameId,
    treasureHuntGameId,
    thgIdFromParams,
  ]);

  // Header options
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: " ",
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
  }, [navigation, onPressHeaderIcon]);

  /** CTA ─ Inizia Gioco:
   * - garantisce il treasureHuntGameId
   * - chiama PATCH /start/{id}
   * - resetta errori a 0 (PATCH /update-errors) best-effort
   * - memorizza l’ID in RAM + storage
   * - naviga a HuntGame passando huntId + treasureHuntGameId
   */
  const onStartGame = useCallback(async () => {
    try {
      if (!huntId) {
        HERR("huntId mancante");
        return;
      }

      HLOG("onStartGame() ▶", {
        huntId,
        playerId,
        thgIdFromParams,
        stateTH: treasureHuntGameId,
      });

      // 1) Assicura TreasureHuntGameId
      const thgIdNum = await ensureTreasureHuntGameId();

      if (!thgIdNum) {
        Alert.alert(
          "Sessione non trovata",
          "Non è disponibile una sessione riprendibile per questa caccia. Avvia la caccia dalla schermata dettagli e riprova.",
        );
        HERR("ensureTreasureHuntGameId → null");
        return;
      }

      if (!Number.isFinite(thgIdNum) || thgIdNum <= 0) {
        HERR("TreasureHuntGameId non valido:", thgIdNum);
        Alert.alert("Errore", "Sessione di gioco non valida (id assente).");
        return;
      }

      setStarting(true);

      // 2) START della sessione
      const res = await apiStartTreasureHuntGame(thgIdNum);

      if (res?.status === 200 || res?.status === 204) {
        // 2b) Persisti comunque (ridondante ma sicuro)
        try {
          setLastGameId(huntId, thgIdNum);
          await saveGameId(huntId, thgIdNum);
          HLOG("Persistito (post-start) treasureHuntGameId:", thgIdNum);
        } catch (e) {
          HERR("Persist post-start fallito:", e?.message || e);
        }

        // 3) reset errori a 0 su backend (best-effort, non blocca il flusso)
        try {
          HLOG("reset errori → /update-errors { totalErrors: 0 }", thgIdNum);
          const r = await apiUpdateErrorsAbsolute({
            treasureHuntGameId: thgIdNum,
            totalErrors: 0,
          });
          HLOG("update-errors confermato totalErrors:", r);
        } catch (e) {
          HERR("reset errori fallito:", e?.message || e);
        }

        // 4) navigazione con thgId
        allowExitRef.current = true;
        HLOG("navigate → HuntGame", {
          huntId,
          treasureHuntGameId: thgIdNum,
          playerId,
        });

        navigation.navigate("HuntGame", {
          huntId,
          treasureHuntGameId: thgIdNum,
          playerId, // opzionale ma utile in downstream
        });
      } else {
        const msg =
          res?.data?.title ||
          res?.data?.message ||
          `Start fallito (status ${res?.status})`;
        Alert.alert("Errore avvio partita", msg);
        HERR("start KO:", res?.status, msg);
      }
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || "Errore rete";
      Alert.alert("Errore avvio partita", msg);
      HERR("onStartGame exception:", msg);
    } finally {
      setStarting(false);
    }
  }, [
    huntId,
    playerId,
    treasureHuntGameId,
    navigation,
    thgIdFromParams,
    ensureTreasureHuntGameId,
  ]);

  // Carica messaggio di benvenuto
  useEffect(() => {
    if (!huntId) return;
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`,
        );
        if (!alive) return;
        const wm = data?.welcomeMessage ?? "";
        setWelcomeMessage(String(wm));
        HLOG("welcomeMessage loaded (len):", String(wm).length);
      } catch (e) {
        if (!alive) return;
        const msg =
          e?.response?.data?.title ||
          e?.response?.data?.message ||
          e?.message ||
          "Impossibile caricare il messaggio di benvenuto.";
        setError(msg);
        HERR("welcome load KO:", msg);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [huntId]);

  return (
    <SafeAreaView style={s.safe}>
      <ImageBackground
        source={require("../../../../assets/images/sfondoIntroduzione.png")}
        style={s.bg}
        resizeMode="cover"
        imageStyle={s.bgImage}
        accessible
        accessibilityLabel="Sfondo introduzione"
      >
        <View style={s.overlay} />

        <View style={s.wrapper}>
          {loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Text style={s.paragraph}>{error}</Text>
          ) : (
            <Text style={s.paragraph}>
              {welcomeMessage && welcomeMessage.trim().length > 0
                ? welcomeMessage
                : "—"}
            </Text>
          )}
        </View>

        {/* CTA in basso */}
        <View style={s.bottomCta}>
          <GradientButton
            title={starting ? "Avvio…" : "Inizia Gioco"}
            onPress={starting ? undefined : onStartGame}
          />
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}
