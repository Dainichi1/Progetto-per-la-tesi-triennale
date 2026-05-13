// screens/Home/Hunts_details/Game/HuntGame/HuntGameEnigmaScreen.js
import React, {
  useRef,
  useEffect,
  useMemo,
  useState,
  useLayoutEffect,
  useCallback,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  ActivityIndicator,
  Pressable,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "@react-native-async-storage/async-storage";

import s from "./HuntGameEnigmaScreen.styles";
import useTreasureHunt from "./useTreasureHunt";
import useImagePreload from "./useImagePreload";

import EnigmaHeader from "./EnigmaHeader";
import CodeInputBox from "./CodeInputBox";
import EnigmaImage from "./EnigmaImage";
import { readLastPosition } from "../resume.storage";
import { getLastGameId, setLastGameId } from "../gameId.store";

/* ===== LOG ===== */
const GLOG = (...a) => console.log("[ENIGMA]", ...a);
const GERR = (...a) => console.log("[ENIGMA][ERR]", ...a);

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

/* ===== Helpers progresso ===== */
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
  return Math.max(1, Math.min(level1to7, 7));
};

/* ===== Ricava ID enigma successivo nel grafo lineare trial/enigma ===== */
function getNextEnigmaIdFromData(hunt, trialIndex, enigmaIndex) {
  try {
    const trials = Array.isArray(hunt?.treasureTrials)
      ? hunt.treasureTrials
      : [];
    const t = trials[trialIndex];
    const curList = Array.isArray(t?.enigmas) ? t.enigmas : [];

    // 1) prossimo nello stesso trial
    const nextInTrial = curList[enigmaIndex + 1]?.id;
    if (Number(nextInTrial) > 0) return Number(nextInTrial);

    // 2) primo del trial successivo
    const nextTrial = trials[trialIndex + 1];
    const nextFirst = Array.isArray(nextTrial?.enigmas)
      ? nextTrial.enigmas[0]?.id
      : null;
    if (Number(nextFirst) > 0) return Number(nextFirst);

    // 3) nessun altro enigma
    return null;
  } catch (e) {
    GERR("getNextEnigmaIdFromData failed", e?.message || e);
    return null;
  }
}

export default function HuntGameEnigmaScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const headerHeight = useHeaderHeight();
  const kaRef = useRef(null);

  const {
    huntId,
    trialIndex = 0,
    enigmaIndex = 0,
    treasureHuntGameId: thFromRoute,
  } = route.params ?? {};
  const isFirstScreen = trialIndex === 0 && enigmaIndex === 0;

  useEffect(() => {
    GLOG("NAV PARAMS ▶", { huntId, trialIndex, enigmaIndex, thFromRoute });
  }, [huntId, trialIndex, enigmaIndex, thFromRoute]);

  // ===== GUARD "correzione in avanti"
  useFocusEffect(
    React.useCallback(() => {
      let alive = true;
      (async () => {
        try {
          const pos = await readLastPosition(huntId);
          if (!alive || !pos) return;

          const curT = Number(trialIndex) || 0;
          const curE = Number(enigmaIndex) || 0;
          const ahead =
            pos.trialIndex > curT ||
            (pos.trialIndex === curT && pos.enigmaIndex > curE);

          if (ahead) {
            navigation.replace("HuntGame", {
              huntId,
              trialIndex: pos.trialIndex,
              enigmaIndex: pos.enigmaIndex,
              treasureHuntGameId: treasureHuntGameId ?? thFromRoute ?? null,
            });
          }
        } catch (e) {
          GERR("resume guard failed", e?.message || e);
        }
      })();

      return () => {
        alive = false;
      };
    }, [
      huntId,
      trialIndex,
      enigmaIndex,
      navigation,
      treasureHuntGameId,
      thFromRoute,
    ]),
  );

  const { hunt, currentTrial, currentEnigma, isDataReady } = useTreasureHunt(
    huntId,
    trialIndex,
    enigmaIndex,
  );

  // ===== Risoluzione robusta del treasureHuntGameId
  const treasureHuntGameId = useMemo(() => {
    const fromParams = thFromRoute ?? null;
    const fromStore = getLastGameId(huntId) ?? null;
    const fromData =
      hunt?.treasureHuntGameId ??
      hunt?.treasureHuntGame?.id ??
      currentTrial?.treasureHuntGameId ??
      currentEnigma?.treasureHuntGameId ??
      currentEnigma?.treasureHuntGame?.id ??
      null;

    const chosen =
      Number(fromParams) > 0
        ? fromParams
        : Number(fromStore) > 0
          ? fromStore
          : (fromData ?? null);

    const out = Number(chosen) > 0 ? Number(chosen) : null;
    GLOG("THG RESOLVE ▶", {
      fromParams,
      fromStore,
      fromData,
      chosen: out,
    });
    return out;
  }, [thFromRoute, huntId, hunt, currentTrial, currentEnigma]);

  // persisti nello store in-memory appena lo conosci
  useEffect(() => {
    if (treasureHuntGameId && huntId) {
      setLastGameId(huntId, treasureHuntGameId);
      GLOG("THG ID ✓ memorizzato nello store", { huntId, treasureHuntGameId });
    }
  }, [huntId, treasureHuntGameId]);

  const {
    authHeader,
    enigmaBgUri,
    useFallbackFirst,
    isImageReady,
    setIsImageReady,
    handleImageLoad,
    handleImageError,
    FALLBACK_FIRST_LOCAL,
  } = useImagePreload(currentEnigma, isFirstScreen);

  /* ===== Calcolo progresso per icona header ===== */
  const [totalSteps, setTotalSteps] = useState(null);
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const trials = Array.isArray(hunt?.treasureTrials)
          ? hunt.treasureTrials
          : [];
        const total = trials.reduce(
          (acc, t) => acc + (Array.isArray(t?.enigmas) ? t.enigmas.length : 0),
          0,
        );
        if (alive && total > 0) setTotalSteps(total);
      } finally {
        const c = await countCompletedForHunt(huntId);
        if (alive) setCompleted(c);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId, hunt?.treasureTrials]);

  const hasTotal = Number.isFinite(totalSteps) && totalSteps > 0;

  const progressIconSource = useMemo(() => {
    if (!hasTotal) return BINOCULARS_ICON;
    const idx = getProgressIconIndex(completed, totalSteps) - 1;
    return PROGRESS_ICONS[idx] ?? PROGRESS_ICONS[0];
  }, [completed, totalSteps, hasTotal]);

  const iconSource = useMemo(
    () => (hasTotal && completed > 0 ? progressIconSource : BINOCULARS_ICON),
    [hasTotal, completed, progressIconSource],
  );

  /* ===== Header (nessun hook in child) ===== */
  useLayoutEffect(() => {
    const renderHeaderRight = () => (
      <Pressable
        onPress={() =>
          navigation.navigate("HuntMenu", {
            huntId,
            treasureHuntGameId,
          })
        }
        hitSlop={10}
        style={s.headerIconBtn}
        accessibilityRole="button"
        accessibilityLabel="Apri menù"
      >
        <Image
          source={iconSource}
          style={s.headerIconImg}
          resizeMode="contain"
          fadeDuration={0}
        />
      </Pressable>
    );

    navigation.setOptions({
      headerShown: true,
      title: currentTrial?.title ?? "Gioco",
      headerTitleAlign: "center",
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: "#FFFFFF",
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerRight: renderHeaderRight,
    });
  }, [navigation, currentTrial?.title, huntId, treasureHuntGameId, iconSource]);

  // ===== Valori per il contenuto (prima di qualsiasi return) =====
  const enigmaName = currentEnigma?.name ?? "";
  const enigmaText = currentEnigma?.text ?? "";
  const enigmaInstruction = currentEnigma?.instruction ?? "";
  const answerText = currentEnigma?.answers?.[0]?.text ?? "";
  const currentEnigmaId = Number(currentEnigma?.id) || null;
  const nextEnigmaIdForSave = useMemo(
    () => getNextEnigmaIdFromData(hunt, trialIndex, enigmaIndex),
    [hunt, trialIndex, enigmaIndex],
  );

  // 🔊 LOG VERBOSO: includo isLast per tracciare se siamo all’ultimo enigma
  useEffect(() => {
    const isLast = !nextEnigmaIdForSave;
    GLOG("ENIGMA IDS ▶", {
      currentEnigmaId,
      nextEnigmaIdForSave,
      isLast,
      fromTrialIndex: trialIndex,
      fromEnigmaIndex: enigmaIndex,
    });
  }, [currentEnigmaId, nextEnigmaIdForSave, trialIndex, enigmaIndex]);

  // crediti totali (opz.) da passare alla Help per UI
  const creditsTotal =
    Number(hunt?.credits) > 0
      ? Number(hunt?.credits)
      : Number.isFinite(totalSteps) && totalSteps > 0
        ? totalSteps
        : undefined;

  // Pulsante Aiuto
  const goHelp = useCallback(() => {
    GLOG("NAV ▶ HuntHelp", {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
      creditsTotal,
    });
    navigation.navigate("HuntHelp", {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
      creditsTotal,
    });
  }, [
    navigation,
    huntId,
    trialIndex,
    enigmaIndex,
    treasureHuntGameId,
    creditsTotal,
  ]);

  const pageReady = isDataReady && isImageReady;

  // Trace sullo stato di caricamento
  useEffect(() => {
    GLOG("PAGE READY? ▶", { isDataReady, isImageReady, pageReady });
  }, [isDataReady, isImageReady, pageReady]);

  if (!pageReady) {
    return (
      <SafeAreaView style={s.safe}>
        {/* Preload invisibile immagine */}
        {useFallbackFirst ? (
          <Image
            source={FALLBACK_FIRST_LOCAL}
            style={{ width: 1, height: 1, opacity: 0 }}
            onLoad={() => {
              GLOG("IMG ▶ fallback-first loaded");
              setIsImageReady(true);
            }}
            fadeDuration={0}
          />
        ) : enigmaBgUri ? (
          <Image
            source={{
              uri: enigmaBgUri,
              ...(authHeader ? { headers: { Authorization: authHeader } } : {}),
            }}
            style={{ width: 1, height: 1, opacity: 0 }}
            onLoad={() => {
              GLOG("IMG ▶ remote loaded", { enigmaBgUri: !!enigmaBgUri });
              handleImageLoad();
            }}
            onError={(e) => {
              GERR("IMG ❌ remote error", e?.nativeEvent ?? e);
              handleImageError(e);
            }}
            fadeDuration={0}
          />
        ) : null}

        <View
          style={[s.bg, { alignItems: "center", justifyContent: "center" }]}
        >
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 12 }}>Caricamento…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.bg}>
        <KeyboardAwareScrollView
          innerRef={(inst) => {
            kaRef.current = inst;
          }}
          enableOnAndroid
          extraHeight={(headerHeight ?? 0) + 12}
          extraScrollHeight={120}
          keyboardOpeningTime={0}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 16,
            paddingTop: 40,
            paddingBottom: 48,
            alignItems: "stretch",
          }}
        >
          <EnigmaHeader title={enigmaName} onHelpPress={goHelp} />

          {/* Il box: aggancio esplicito allo scroll quando un input va in focus */}
          <CodeInputBox
            enigmaText={enigmaText}
            instruction={enigmaInstruction}
            answerText={answerText}
            onCompleteChange={(isComplete) =>
              console.log("[LOG] answer complete:", isComplete)
            }
            huntId={huntId}
            trialIndex={trialIndex}
            enigmaIndex={enigmaIndex}
            treasureHuntGameId={treasureHuntGameId}
            currentEnigmaId={currentEnigmaId}
            nextEnigmaIdForSave={nextEnigmaIdForSave}
            onInputFocus={(inputRef) => {
              GLOG("SCROLL ▶ focus input → scrollToFocusedInput");
              kaRef.current?.scrollToFocusedInput?.(inputRef);
            }}
          />

          {/* Immagine sotto: scrolla quando serve, non schiaccia il box */}
          <EnigmaImage
            useFallbackFirst={useFallbackFirst}
            FALLBACK_FIRST_LOCAL={FALLBACK_FIRST_LOCAL}
            enigmaBgUri={enigmaBgUri}
            authHeader={authHeader}
            isFirstScreen={isFirstScreen}
            onLoad={() => {
              GLOG("IMG ▶ visible loaded");
              handleImageLoad();
            }}
            onError={(e) => {
              GERR("IMG ❌ visible error", e?.nativeEvent ?? e);
              handleImageError(e);
            }}
          />
        </KeyboardAwareScrollView>
      </View>
    </SafeAreaView>
  );
}
