import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect,
} from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  BackHandler,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../../services/axiosInstance";
import GradientButton from "../../../../../components/GradientButton";
import s from "./ComplimentScreen.styles";

// ✅ util per reset per-caccia (dal resume.storage.js aggiornato)
import { resetLocalProgressForHunt } from "../resume.storage";

const BG_IMG = require("../../../../../assets/images/GreenRoundBlur2.png");
const { width, height } = Dimensions.get("window");
const BG_SIZE = Math.max(width, height) * 0.7;
const BG_OFFSET_Y = -height * 0.08;
const GEM_SIZE = Math.min(width, height) * 0.8;

// Mappa statica immagini gemme
const GEM_SOURCES = {
  1: require("../../../../../assets/images/GemLevel1.png"),
  2: require("../../../../../assets/images/GemLevel2.png"),
  3: require("../../../../../assets/images/GemLevel3.png"),
  4: require("../../../../../assets/images/GemLevel4.png"),
  5: require("../../../../../assets/images/GemLevel5.png"),
  6: require("../../../../../assets/images/GemLevel6.png"),
  7: require("../../../../../assets/images/GemLevel7.png"),
  8: require("../../../../../assets/images/GemLevel8.png"),
  9: require("../../../../../assets/images/GemLevel9.png"),
  10: require("../../../../../assets/images/GemLevel10.png"),
  11: require("../../../../../assets/images/GemLevel11.png"),
  12: require("../../../../../assets/images/GemLevel12.png"),
  13: require("../../../../../assets/images/GemLevel13.png"),
  14: require("../../../../../assets/images/GemLevel14.png"),
  15: require("../../../../../assets/images/GemLevel15.png"),
  16: require("../../../../../assets/images/GemLevel16.png"),
};
const clampLevel = (n) => Math.max(1, Math.min(16, Math.floor(n || 1)));

// Lettura userId per chiamare l’API livello/crediti
const loadUserId = async () => {
  const keys = ["userId", "user_id", "accountId"];
  for (const k of keys) {
    const v = await AsyncStorage.getItem(k);
    if (v) return v;
  }
  return null;
};

export default function ComplimentScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { params = {} } = useRoute();
  const huntId =
    params?.huntId ??
    params?.id ??
    params?.treasureHuntId ??
    params?.treasureHunt?.id ??
    null;

  const [level, setLevel] = useState(1);
  const [isNavigating, setIsNavigating] = useState(false);
  const allowExitRef = useRef(false);
  const didResetRef = useRef(false);

  // 🔒 Blocca back (hardware + gesture/pop) e nasconde header
  useFocusEffect(
    useCallback(() => {
      navigation.setOptions({
        headerShown: false,
        gestureEnabled: false,
        headerBackVisible: false,
        headerLeft: () => null,
      });

      allowExitRef.current = false;

      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return;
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

  // 🧹 Reset COMPLETO appena si entra nella schermata (idempotente)
  useEffect(() => {
    if (!huntId || didResetRef.current) return;
    didResetRef.current = true;
    // best-effort: non attendiamo, ma possiamo anche await se preferisci
    (async () => {
      try {
        await resetLocalProgressForHunt(huntId);
      } catch (e) {
        console.log(
          "[ComplimentScreen] reset all'ingresso fallito:",
          e?.message || e
        );
      }
    })();
  }, [huntId]);

  // 🔄 Carica livello utente
  useFocusEffect(
    useCallback(() => {
      (async () => {
        try {
          const userId = await loadUserId();
          if (!userId) {
            console.log("[ComplimentScreen] userId non trovato");
            return;
          }
          const { data } = await axiosInstance.get(
            "/api/accounts/player-level-credits",
            { params: { userId } }
          );
          const lv = Number(data?.level);
          if (Number.isFinite(lv)) setLevel(clampLevel(lv));
        } catch (e) {
          console.log(
            "[ComplimentScreen] fetch livello errore:",
            e?.message || e
          );
        }
      })();
    }, [])
  );

  const gemSource = useMemo(
    () => GEM_SOURCES[clampLevel(level)] || GEM_SOURCES[1],
    [level]
  );

  // ▶️ Vai a "Gemme" (il reset è già stato fatto all'ingresso)
  const onPressGems = useCallback(async () => {
    if (isNavigating) return;
    setIsNavigating(true);
    try {
      allowExitRef.current = true;
      navigation.replace("GemmeScreen");
    } catch (e) {
      console.log("[ComplimentScreen] navigate Gemme errore:", e?.message || e);
      allowExitRef.current = true;
      navigation.replace("GemmeScreen");
    } finally {
      setIsNavigating(false);
    }
  }, [isNavigating, navigation]);

  return (
    <SafeAreaView
      style={[s.safe, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      {/* Layer assoluto: sfondo + gemma */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={s.bgWrap}>
          <Image
            source={BG_IMG}
            style={{
              width: BG_SIZE,
              height: BG_SIZE,
              transform: [{ translateY: BG_OFFSET_Y }],
            }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <Image
            source={gemSource}
            style={{
              width: GEM_SIZE,
              height: GEM_SIZE,
              position: "absolute",
              transform: [{ translateY: BG_OFFSET_Y }],
            }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        </View>
      </View>

      {/* Contenuto */}
      <View style={s.container}>
        <Text style={[s.title, { marginTop: Math.max(140, height * 0.5) }]}>
          Complimenti!
        </Text>
        <Text style={[s.title, { marginTop: 8 }]}>
          Hai raggiunto il livello {clampLevel(level)}
        </Text>
      </View>

      {/* Bottone in basso */}
      <View style={[s.buttonWrap, { paddingBottom: insets.bottom || 12 }]}>
        <GradientButton
          title={isNavigating ? "Sto aprendo..." : "Visualizza Gemme"}
          onPress={onPressGems}
          style={s.button}
          textStyle={{ textAlign: "center" }}
          disabled={isNavigating}
        />
      </View>
    </SafeAreaView>
  );
}
