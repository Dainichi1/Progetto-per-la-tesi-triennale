import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useLayoutEffect,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Image,
  BackHandler,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./HuntGameClueScreen.styles";
import GradientButton from "../../../../../components/GradientButton";
import { saveLastPosition } from "../resume.storage";

/* ===== Progress icons (1..8) ===== */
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

const BINOCULARS_ICON = require("../../../../../assets/images/start_binoculars.png");

/* ===== Helpers ===== */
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
const getProgressIconIndex = (completed, total) => {
  if (!total) return 1;
  if (completed >= total) return 8;
  const clamped = Math.max(0, Math.min(completed, total));
  const level1to7 = Math.ceil((clamped * 7) / total);
  return Math.max(1, Math.min(level1to7, 7)); // 1..7
};

/* ===== HeaderRight stabile che legge i params della rotta ===== */
function HeaderRight() {
  const navigation = useNavigation();
  const route = useRoute();
  const icon = route.params?.headerIcon ?? BINOCULARS_ICON;
  const huntId = route.params?.huntId;

  const onOpenMenu = useCallback(() => {
    const thg = route.params?.treasureHuntGameId;
    navigation.navigate("HuntMenu", { huntId, treasureHuntGameId: thg });
  }, [navigation, huntId]);

  return (
    <Pressable
      onPress={onOpenMenu}
      hitSlop={10}
      style={s.headerIconBtn}
      accessibilityRole="button"
      accessibilityLabel="Apri menù"
    >
      <Image
        source={icon}
        style={s.headerIconImg}
        resizeMode="contain"
        fadeDuration={0} // zero fade = zero flicker
      />
    </Pressable>
  );
}

export default function HuntGameClueScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const {
    huntId,
    trialIndex: trialIndexParam = 0,
    enigmaIndex: enigmaIndexParam = 0,
    treasureHuntGameId,
  } = route.params ?? {};
  const trialIndex = Number(trialIndexParam) || 0;
  const enigmaIndex = Number(enigmaIndexParam) || 0;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hunt, setHunt] = useState(null);

  // Stato progresso per icona header
  const [totalSteps, setTotalSteps] = useState(null);
  const [completed, setCompleted] = useState(0);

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
        setHunt(data);

        // calcolo totale enigmi per la progress bar header
        const trials = Array.isArray(data?.treasureTrials)
          ? data.treasureTrials
          : [];
        const total = trials.reduce(
          (acc, t) => acc + (Array.isArray(t?.enigmas) ? t.enigmas.length : 0),
          0,
        );
        if (total > 0) setTotalSteps(total); // niente fallback "4"
      } catch (e) {
        if (!alive) return;
        setError(
          e?.response?.data?.title ||
            e?.response?.data?.message ||
            e?.message ||
            "Impossibile caricare i dati della caccia.",
        );
      } finally {
        if (!alive) return;
        setLoading(false);
        const c = await countCompletedForHunt(huntId);
        if (alive) setCompleted(c);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  // Trial selezionata dai params
  const selectedTrial = useMemo(
    () => hunt?.treasureTrials?.[trialIndex] ?? null,
    [hunt, trialIndex],
  );

  const headerTitle = selectedTrial?.title ?? "Gioco";
  const trialClue = selectedTrial?.clue ?? "";

  // icona progresso per header (anti-flash)
  const hasTotal = Number.isFinite(totalSteps) && totalSteps > 0;
  const progressIconSource = useMemo(() => {
    if (!hasTotal) return BINOCULARS_ICON;
    const idx = getProgressIconIndex(completed, totalSteps) - 1;
    return PROGRESS_ICONS[idx] ?? PROGRESS_ICONS[0];
  }, [completed, totalSteps, hasTotal]);

  const headerIcon =
    hasTotal && completed > 0 ? progressIconSource : BINOCULARS_ICON;

  /* Header montato UNA sola volta (componente stabile) */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitleAlign: "center",
      title: headerTitle,
      headerBackTitleVisible: false,
      headerBackVisible: false,
      headerLeft: () => null,
      gestureEnabled: false,
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: { elevation: 0, shadowOpacity: 0, borderBottomWidth: 0 },
      headerRight: () => <HeaderRight />,
    });
  }, [navigation, headerTitle]);

  /* Aggiorna SOLO i params della rotta quando cambia l'icona (no remount) */
  useEffect(() => {
    navigation.setParams({ headerIcon, huntId });
  }, [navigation, headerIcon, huntId]);

  // Non permettere di "uscire" indietro da questa schermata
  useEffect(() => {
    const sub = navigation.addListener("beforeRemove", (e) => {
      const t = e?.data?.action?.type;
      if (t === "GO_BACK" || t === "POP" || t === "POP_TO_TOP") {
        e.preventDefault();
      }
    });
    return sub;
  }, [navigation]);

  // Android hardware back: quando questa schermata è in focus, consuma l'evento
  useFocusEffect(
    useCallback(() => {
      const onBack = () => true;
      const bh = BackHandler.addEventListener("hardwareBackPress", onBack);
      return () => bh.remove();
    }, []),
  );

  const onGoToEnigma = useCallback(() => {
    saveLastPosition(huntId, trialIndex, enigmaIndex);
    navigation.navigate("HuntGameEnigma", {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
    });
  }, [navigation, huntId, trialIndex, enigmaIndex, treasureHuntGameId]);

  useEffect(() => {
    if (huntId != null) {
      saveLastPosition(huntId, trialIndex, enigmaIndex);
    }
  }, [huntId, trialIndex, enigmaIndex]);

  return (
    <SafeAreaView style={s.safe}>
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator />
        </View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.error}>{error}</Text>
        </View>
      ) : (
        <View
          style={s.bg}
          accessible
          accessibilityLabel="Schermata indizio tappa"
        >
          <View style={s.clueWrap}>
            <Text style={s.clueHeading}>Indizio</Text>
            <Text style={s.clueText}>
              {trialClue && trialClue.trim().length > 0 ? trialClue : "—"}
            </Text>
          </View>

          {/* CTA in basso */}
          <View style={s.bottomCta}>
            <GradientButton title="Vai all'enigma" onPress={onGoToEnigma} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
