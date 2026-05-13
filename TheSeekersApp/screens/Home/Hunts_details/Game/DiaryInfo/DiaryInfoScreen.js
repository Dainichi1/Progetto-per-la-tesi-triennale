import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  Image,
  BackHandler,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./DiaryInfoScreen.styles";
import GradientButton from "../../../../../components/GradientButton";
import {
  saveLastPosition,
  markHuntEndPending,
  isHuntEndPending, // 👈 nuovo: per salto diretto a ClosingMessage dopo logout/relogin
} from "../resume.storage";

/* ====== ICONE progresso (1..8) ====== */
const PROGRESS_ICONS = [
  require("../../../../../assets/icons/IconLevel1.png"),
  require("../../../../../assets/icons/IconLevel2.png"),
  require("../../../../../assets/icons/IconLevel3.png"),
  require("../../../../../assets/icons/IconLevel4.png"),
  require("../../../../../assets/icons/IconLevel5.png"),
  require("../../../../../assets/icons/IconLevel6.png"),
  require("../../../../../assets/icons/IconLevel7.png"),
  require("../../../../../assets/icons/IconLevel8.png"),
];

/* ===== helper: conteggio step completati per la caccia ===== */
const countCompletedForHunt = async (huntId) => {
  if (!huntId) return 0;
  try {
    const prefix = `step_completed:${huntId}:`;
    const keys = await AsyncStorage.getAllKeys();
    const huntKeys = keys.filter((k) => k.startsWith(prefix));
    if (!huntKeys.length) return 0;
    const entries = await AsyncStorage.multiGet(huntKeys);
    return entries.reduce((acc, [, v]) => (v === "1" ? acc + 1 : acc), 0);
  } catch {
    return 0;
  }
};

/* ===== mapping completed/total → indice icona ===== */
const getProgressIconIndex = (completed, total) => {
  if (!total) return 1;
  if (completed >= total) return 8;
  const clamped = Math.max(0, Math.min(completed, total));
  const level1to7 = Math.ceil((clamped * 7) / total);
  return Math.max(1, Math.min(level1to7, 7));
};

export default function DiaryInfoScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const allowExitRef = useRef(false); // sblocca uscita solo quando lo decidiamo noi

  const { huntId, treasureHuntGameId, trialIndex, enigmaIndex } =
    route.params ?? {};

  /* ==== progress state (replica menu) ==== */
  const [totalSteps, setTotalSteps] = useState(4);
  const [completed, setCompleted] = useState(0);

  /* ---- BLOCCO BACK (Android hardware + iOS/Android pop/gesture) ---- */
  useFocusEffect(
    useCallback(() => {
      allowExitRef.current = false;

      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return; // consenti l'uscita solo se sbloccata
        e.preventDefault();
      });

      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true
      );

      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation])
  );
  /* ------------------------------------------------------------------ */

  /* Se la caccia è finita (flag end-pending) → salta SUBITO a ClosingMessage */
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!huntId) return;
      const pending = await isHuntEndPending(huntId);
      if (alive && pending) {
        allowExitRef.current = true;
        const completedSteps = await countCompletedForHunt(huntId);
        navigation.replace("ClosingMessage", {
          huntId,
          treasureHuntGameId,
          completedSteps,
        });
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId, treasureHuntGameId, navigation]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`
        );
        const trials = Array.isArray(data?.treasureTrials)
          ? data.treasureTrials
          : [];
        const total = trials.reduce(
          (acc, t) => acc + (Array.isArray(t?.enigmas) ? t.enigmas.length : 0),
          0
        );
        if (alive) setTotalSteps(Math.max(1, total || 4));
      } catch {
        /* fallback già impostato */
      } finally {
        const c = await countCompletedForHunt(huntId);
        if (alive) setCompleted(c);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  /* ===== icona di progresso corrente (con fallback sicuro) ===== */
  const progressIconSource = useMemo(() => {
    const idx = getProgressIconIndex(completed, totalSteps) - 1; // 0-based
    const safe = Math.max(0, Math.min(idx, PROGRESS_ICONS.length - 1));
    return PROGRESS_ICONS[safe] ?? PROGRESS_ICONS[0];
  }, [completed, totalSteps]);

  /* ===== Header ===== */
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: "CONSULTA IL TUO DIARIO DI VIAGGIO",
      headerTitleAlign: "center",
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      // disabilita back e swipe-back
      gestureEnabled: false,
      headerBackVisible: false,
      headerLeft: () => null,
      headerStyle: {
        backgroundColor: "#FFFFFF",
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerRight: () => (
        <View style={s.headerRightRow}>
          <Image
            source={require("../../../../../assets/icons/forwardButton.png")}
            style={s.headerForwardIcon}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <Pressable
            onPress={async () => {
              // se fine-pending, porta direttamente alla chiusura
              if (await isHuntEndPending(huntId)) {
                allowExitRef.current = true;
                const completedSteps = await countCompletedForHunt(huntId);
                navigation.navigate("ClosingMessage", {
                  huntId,
                  treasureHuntGameId,
                  completedSteps,
                });
                return;
              }
              const completedSteps = await countCompletedForHunt(huntId);
              // sblocchiamo l'uscita solo per aprire il Menù
              allowExitRef.current = true;
              navigation.navigate("HuntMenu", {
                huntId,
                treasureHuntGameId,
                completedSteps,
              });
            }}
            hitSlop={10}
            style={s.headerIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Apri menù"
          >
            <Image
              source={progressIconSource}
              style={s.headerIconImg}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
          </Pressable>
        </View>
      ),
    });
  }, [navigation, huntId, treasureHuntGameId, progressIconSource]);

  const onNextStep = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(
        `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`
      );
      const trials = data?.treasureTrials ?? [];
      const curT = Number(trialIndex) || 0;
      const curE = Number(enigmaIndex) || 0;
      const trial = trials[curT];

      let nextTrial = curT;
      let nextEnigma = curE + 1;
      const enigmasLen = Array.isArray(trial?.enigmas)
        ? trial.enigmas.length
        : 0;

      if (nextEnigma >= enigmasLen) {
        nextTrial = curT + 1;
        nextEnigma = 0;
      }

      // sblocca uscita prima della navigazione controllata
      allowExitRef.current = true;

      if (trials[nextTrial] && trials[nextTrial]?.enigmas?.[nextEnigma]) {
        // ✅ salva la prossima posizione per il resume dopo eventuale logout/crash
        await saveLastPosition(huntId, nextTrial, nextEnigma);

        navigation.replace("HuntGame", {
          huntId,
          trialIndex: nextTrial,
          enigmaIndex: nextEnigma,
        });
      } else {
        // ✅ FINE GIOCO: nessun prossimo step → marca end-pending (non resettiamo subito)
        await markHuntEndPending(huntId);

        const completedSteps = await countCompletedForHunt(huntId);
        navigation.replace("ClosingMessage", {
          huntId,
          treasureHuntGameId,
          completedSteps,
        });
      }
    } catch {
      // Se qualcosa va storto, ma la caccia risulta finita, vai comunque alla chiusura
      if (await isHuntEndPending(huntId)) {
        allowExitRef.current = true;
        const completedSteps = await countCompletedForHunt(huntId);
        navigation.replace("ClosingMessage", {
          huntId,
          treasureHuntGameId,
          completedSteps,
        });
        return;
      }
      allowExitRef.current = true;
      const completedSteps = await countCompletedForHunt(huntId);
      navigation.replace("HuntMenu", {
        huntId,
        treasureHuntGameId,
        completedSteps,
      });
    }
  }, [navigation, huntId, treasureHuntGameId, trialIndex, enigmaIndex]);

  return (
    <SafeAreaView
      style={[s.safe, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <View style={s.container}>
        <Text style={s.infoText}>
          Il Diario contiene preziosi consigli per proseguire.
        </Text>

        {/* cerchio verde con TUTTO dentro */}
        <View style={s.centerWrap}>
          <Image
            source={require("../../../../../assets/images/GreenRoundBlur2.png")}
            style={s.centerAura}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <View style={s.centerOverlay}>
            <Image
              source={progressIconSource}
              style={s.centerBinoculars}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={s.progressCounter}>
              {completed}/{totalSteps}
            </Text>
            <Text style={s.progressLabel}>Tappe completate</Text>
          </View>
        </View>

        <View style={s.buttonWrap}>
          <GradientButton title="Prossima tappa" onPress={onNextStep} />
        </View>
      </View>
    </SafeAreaView>
  );
}
