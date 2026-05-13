// screens/Home/Hunts_details/Game/CorrectScreen.jsx
import React, {
  useEffect,
  useCallback,
  useState,
  useMemo,
  useRef,
  useLayoutEffect,
  createContext,
  useContext,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  Pressable,
  BackHandler,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import s from "./CorrectScreen.styles";
import axiosInstance from "../../../../../services/axiosInstance";
import GradientButton from "../../../../../components/GradientButton";
import { saveNextPositionIfAny } from "../resume.storage";

/* ===================== Helpers persistenza ===================== */
const completedKey = (huntId, trialIdx, enigmaIdx) =>
  `step_completed:${huntId}:${trialIdx}:${enigmaIdx}`;

const claimedKey = (huntId, trialIdx) => `drop_claimed:${huntId}:${trialIdx}`;
const invKey = (huntId) => `inventory_collected:${huntId}`;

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

const claimDropOnce = async (huntId, trialIdx, item) => {
  try {
    const ck = claimedKey(huntId, trialIdx);
    const already = await AsyncStorage.getItem(ck);
    if (already === "1") return;
    const raw = await AsyncStorage.getItem(invKey(huntId));
    const curr = raw ? JSON.parse(raw) : [];
    const exists = curr.some((x) => String(x.id) === String(item?.id));
    const next = exists
      ? curr
      : [...curr, { id: item?.id, name: item?.name || "" }];
    await AsyncStorage.setItem(invKey(huntId), JSON.stringify(next));
    await AsyncStorage.setItem(ck, "1");
  } catch {}
};

/* ===================== PROGRESS ICONS (1..8) ===================== */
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
const STANDARD_BINOCULARS = require("../../../../../assets/images/start_binoculars.png");

const getProgressIconIndex = (completed, total) => {
  if (!total) return 1;
  if (completed >= total) return 8;
  const clamped = Math.max(0, Math.min(completed, total));
  const level1to7 = Math.ceil((clamped * 7) / total);
  return Math.max(1, Math.min(level1to7, 7));
};

/* ===================== URL helpers ===================== */
const MEDIA_HOST = "https://hub.theseekers.it";
const API_HOST = (() => {
  try {
    const base = axiosInstance?.defaults?.baseURL || "";
    return base ? new URL(base).origin : MEDIA_HOST;
  } catch {
    return MEDIA_HOST;
  }
})();
const toAbsoluteUri = (p) => {
  if (!p) return null;
  const s = String(p).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/GamesMedia/")) return `${MEDIA_HOST}${s}`;
  return `${API_HOST}${s.startsWith("/") ? "" : "/"}${s}`;
};
const httpVariants = (abs) => {
  if (!abs) return [];
  const https = abs.replace(/^http:\/\//i, "https://");
  const http = abs.replace(/^https:\/\//i, "http://");
  return Array.from(new Set([https, http]));
};
const headExists = async (url) => {
  try {
    const r = await fetch(url, { method: "HEAD" });
    return r.status >= 200 && r.status < 300;
  } catch {
    return false;
  }
};

/* ===================== Estrazione dropItem ===================== */
const pickTrialDrop = (trial) => {
  if (!trial?.dropItem) return { item: null, primary: null, thumb: null };
  const item = trial.dropItem;
  const primary = item.imagePath || null;
  const thumb = item.imageThumbPath || null;
  return { item, primary, thumb };
};
const pickEnigmaDrop = (enigma) => {
  if (!enigma) return { item: null, primary: null, thumb: null };
  const item = enigma.dropItem ?? null;
  let primary =
    item?.imagePath ??
    enigma.dropItemImagePath ??
    enigma.dropItemUrl ??
    enigma.dropItemURL ??
    null;
  let thumb = item?.imageThumbPath ?? enigma.dropItemThumb ?? null;
  if (!primary || !thumb) {
    const answers = Array.isArray(enigma.answers) ? enigma.answers : [];
    for (const ans of answers) {
      primary =
        primary ??
        ans?.dropItem?.imagePath ??
        ans?.onSuccess?.dropItem?.imagePath ??
        ans?.reward?.imagePath ??
        null;
      thumb =
        thumb ??
        ans?.dropItem?.imageThumbPath ??
        ans?.onSuccess?.dropItem?.imageThumbPath ??
        ans?.reward?.imageThumbPath ??
        null;
      if (primary && thumb) break;
    }
  }
  return { item, primary, thumb };
};

/* ===================== Header Context per icona stabile ===================== */
const HeaderCtx = createContext({
  icon: STANDARD_BINOCULARS,
  onPress: () => {},
});
const useHeaderCtx = () => useContext(HeaderCtx);

function HeaderRight() {
  const { icon, onPress } = useHeaderCtx();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={s.headerIconBtn}
      accessibilityRole="button"
      accessibilityLabel="Apri menù"
    >
      <Image
        source={icon}
        style={s.headerIconImg}
        resizeMode="contain"
        fadeDuration={0} // evita fade-in su Android
      />
    </Pressable>
  );
}

/* ===================== Component ===================== */
export default function CorrectScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const allowExitRef = useRef(false); // sblocchiamo l’uscita solo quando premi "Continua"

  const { huntId, treasureHuntGameId, trialIndex, enigmaIndex } =
    route.params ?? {};

  const [dropImage, setDropImage] = useState(null);
  const [authHeader, setAuthHeader] = useState(null);

  // ===== Stato progresso per icona header =====
  const [totalSteps, setTotalSteps] = useState(null);
  const [completed, setCompleted] = useState(0);

  /* ---- BLOCCO BACK (Android hardware + iOS/Android pop/gesture) ---- */
  useFocusEffect(
    useCallback(() => {
      allowExitRef.current = false;

      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return; // consenti l'uscita solo quando sbloccata
        e.preventDefault();
      });

      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true // consuma l'evento -> non torna indietro
      );

      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation])
  );
  /* ------------------------------------------------------------------ */

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!huntId) return;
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
        // 👉 Niente fallback 4: impostiamo il totale solo quando noto
        if (alive && total > 0) setTotalSteps(total);
      } catch {
        // non impostiamo totalSteps se fallisce: restano i binocoli
      } finally {
        const c = await countCompletedForHunt(huntId);
        if (alive) setCompleted(c);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  const hasTotal = Number.isFinite(totalSteps) && totalSteps > 0;

  const progressIconSource = useMemo(() => {
    if (!hasTotal) return STANDARD_BINOCULARS; // evita stato provvisorio
    const idx = getProgressIconIndex(completed, totalSteps) - 1;
    return PROGRESS_ICONS[idx] ?? PROGRESS_ICONS[0];
  }, [completed, totalSteps, hasTotal]);

  const headerIconSource =
    hasTotal && completed > 0 ? progressIconSource : STANDARD_BINOCULARS;

  /* ===== Apertura menù (aggiorna completati e sblocca uscita) ===== */
  const onOpenMenu = useCallback(async () => {
    try {
      if (huntId != null && trialIndex != null && enigmaIndex != null) {
        await AsyncStorage.setItem(
          completedKey(huntId, trialIndex, enigmaIndex),
          "1"
        );
      }
      const completedSteps = await countCompletedForHunt(huntId);
      allowExitRef.current = true;
      navigation.navigate("HuntMenu", {
        huntId,
        treasureHuntGameId,
        completedSteps,
      });
    } catch {
      allowExitRef.current = true;
      navigation.navigate("HuntMenu", { huntId, treasureHuntGameId });
    }
  }, [huntId, trialIndex, enigmaIndex, navigation, treasureHuntGameId]);

  /* ===== Header: configurato una volta, componente header stabile ===== */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: "",
      headerTitle: () => null,
      headerTitleAlign: "center",
      headerBackVisible: false,
      headerLeft: () => null,
      headerBackTitleVisible: false,
      headerShadowVisible: false,
      headerTransparent: true,
      headerStyle: {
        backgroundColor: "transparent",
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerRight: () => (
        <Pressable
          onPress={onOpenMenu}
          hitSlop={10}
          style={s.headerIconBtn}
          accessibilityRole="button"
          accessibilityLabel="Apri menù"
        >
          <Image
            source={headerIconSource}
            style={s.headerIconImg}
            resizeMode="contain"
            fadeDuration={0} // niente fade-in = niente flicker
          />
        </Pressable>
      ),
    });
  }, [navigation, onOpenMenu, headerIconSource]);

  /* ===== Marca step completata (idempotente) ===== */
  useEffect(() => {
    (async () => {
      if (huntId != null && trialIndex != null && enigmaIndex != null) {
        try {
          await AsyncStorage.setItem(
            completedKey(huntId, trialIndex, enigmaIndex),
            "1"
          );
          const c = await countCompletedForHunt(huntId);
          setCompleted(c);
        } catch {}
      }
    })();
  }, [huntId, trialIndex, enigmaIndex]);

  /* ===== Token per <Image/> (se servono header protetti) ===== */
  useEffect(() => {
    (async () => {
      try {
        const t = await SecureStore.getItemAsync("accessToken");
        if (t) {
          const header = t.startsWith("Bearer ") ? t : `Bearer ${t}`;
          setAuthHeader(header);
        }
      } catch {}
    })();
  }, []);

  /* ===== Carica playable, salva NEXT POS, risolvi immagine e CLAIMA drop ===== */
  useEffect(() => {
    (async () => {
      try {
        if (huntId == null) return;
        const { data } = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`
        );
        const trials = data?.treasureTrials ?? [];
        const curT = Number(trialIndex) || 0;
        const curE = Number(enigmaIndex) || 0;

        try {
          await saveNextPositionIfAny(huntId, data, curT, curE);
        } catch {}

        const trial = trials?.[curT];
        const enigma = trial?.enigmas?.[curE];

        let { item, primary, thumb } = pickTrialDrop(trial);
        if (!item && (!primary || !thumb)) {
          const fromEnigma = pickEnigmaDrop(enigma);
          item = fromEnigma.item ?? item;
          primary = primary ?? fromEnigma.primary;
          thumb = thumb ?? fromEnigma.thumb;
        }

        if (item?.id != null) {
          await claimDropOnce(huntId, curT, { id: item.id, name: item.name });
        }

        const absPrimary = primary ? encodeURI(toAbsoluteUri(primary)) : null;
        const absThumb = thumb ? encodeURI(toAbsoluteUri(thumb)) : null;

        const candidates = Array.from(
          new Set([
            ...(absThumb ? httpVariants(absThumb) : []),
            ...(absPrimary ? httpVariants(absPrimary) : []),
          ])
        );

        let chosen = null;
        for (let i = 0; i < candidates.length; i++) {
          const url = candidates[i];
          const okHead = await headExists(url);
          if (!okHead) continue;
          try {
            const ok = await Image.prefetch(url);
            if (ok) {
              chosen = url;
              break;
            }
          } catch {}
        }
        if (!chosen) {
          for (let i = 0; i < candidates.length; i++) {
            const url = candidates[i];
            try {
              const ok = await Image.prefetch(url);
              if (ok) {
                chosen = url;
                break;
              }
            } catch {}
          }
        }
        setDropImage(chosen || null);
      } catch {
        setDropImage(null);
      }
    })();
  }, [huntId, trialIndex, enigmaIndex]);

  /* ===== Avanti ===== */
  const onContinue = useCallback(() => {
    allowExitRef.current = true;
    navigation.replace("DiaryInfo", {
      huntId,
      treasureHuntGameId,
      trialIndex,
      enigmaIndex,
    });
  }, [navigation, huntId, treasureHuntGameId, trialIndex, enigmaIndex]);

  const headerCtxValue = useMemo(
    () => ({ icon: headerIconSource, onPress: onOpenMenu }),
    [headerIconSource, onOpenMenu]
  );

  /* ===== UI ===== */
  return (
    <HeaderCtx.Provider value={headerCtxValue}>
      <SafeAreaView
        style={[
          s.safe,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <View style={s.container}>
          {/* Sfondo verde circolare in alto (GreenRoundBlur) */}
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

          {/* Sfondo verde circolare in basso (GreenRoundBlur) */}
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

          <Text style={s.title} accessibilityRole="header">
            Tappa completata!
          </Text>

          <View style={s.imageWrap}>
            <Image
              source={require("../../../../../assets/images/binoculars-success.png")}
              style={s.image}
              resizeMode="contain"
              accessibilityLabel="Successo: tappa completata"
              accessibilityIgnoresInvertColors
            />
          </View>

          {/* Immagine dropItem dinamica (se presente) */}
          {dropImage && (
            <View style={s.dropImageWrap}>
              <Image
                source={
                  authHeader && !String(dropImage).startsWith(MEDIA_HOST)
                    ? { uri: dropImage, headers: { Authorization: authHeader } }
                    : { uri: dropImage }
                }
                style={s.dropImage}
                resizeMode="contain"
                accessibilityLabel="Oggetto trovato"
              />
            </View>
          )}

          <View style={s.buttonWrap}>
            <GradientButton title="Continua" onPress={onContinue} />
          </View>
        </View>
      </SafeAreaView>
    </HeaderCtx.Provider>
  );
}
