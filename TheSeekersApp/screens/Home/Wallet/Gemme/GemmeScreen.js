import React, { useEffect, useState, useCallback } from "react";
import { BlurView } from "expo-blur";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  BackHandler,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import styles from "./GemmeScreen.styles";
import axiosInstance from "../../../../services/axiosInstance";
import { useAuth } from "../../../../App";
import Footer from "../../Play/Footer";

/* --- mapping immagini livello (1..16) --- */
const LEVEL_IMAGES = {
  1: require("../../../../assets/images/GemLevel1.png"),
  2: require("../../../../assets/images/GemLevel2.png"),
  3: require("../../../../assets/images/GemLevel3.png"),
  4: require("../../../../assets/images/GemLevel4.png"),
  5: require("../../../../assets/images/GemLevel5.png"),
  6: require("../../../../assets/images/GemLevel6.png"),
  7: require("../../../../assets/images/GemLevel7.png"),
  8: require("../../../../assets/images/GemLevel8.png"),
  9: require("../../../../assets/images/GemLevel9.png"),
  10: require("../../../../assets/images/GemLevel10.png"),
  11: require("../../../../assets/images/GemLevel11.png"),
  12: require("../../../../assets/images/GemLevel12.png"),
  13: require("../../../../assets/images/GemLevel13.png"),
  14: require("../../../../assets/images/GemLevel14.png"),
  15: require("../../../../assets/images/GemLevel15.png"),
  16: require("../../../../assets/images/GemLevel16.png"),
};

const clampLevel = (n) => Math.min(16, Math.max(1, Math.round(Number(n) || 1)));

const FOOTER_HEIGHT = 61;
const { width: SCREEN_W } = Dimensions.get("window");
const H_PADDING = 16;
const TILE_GAP = 12;
const TILE_W = (SCREEN_W - H_PADDING * 2 - TILE_GAP * 3) / 4;

const bgForLevel = (n) => {
  if (n <= 4) return "#EAF6E8";
  if (n <= 8) return "#FDEFE6";
  if (n <= 12) return "#EEF3FF";
  return "#FFF7DD";
};

export default function GemmeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { userId } = useAuth();

  const [level, setLevel] = useState(1);
  const [loadingLevel, setLoadingLevel] = useState(false);

  // --- REDIRECT BACK → WalletScreen (Android hardware + iOS/Android pop/gesture) ---
  const goWallet = useCallback(() => {
    navigation.navigate("WalletScreen");
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      // intercetta tutti i "pop" dello stack (tasto back in header/gesture iOS)
      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        // impedisce il pop corrente e porta al Wallet
        e.preventDefault();
        goWallet();
      });

      // intercetta hardware back Android
      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          goWallet();
          return true; // consumato
        }
      );

      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation, goWallet])
  );
  // -------------------------------------------------------------------------------

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    setLoadingLevel(true);

    const url = `/api/accounts/player-level-credits?userId=${encodeURIComponent(
      userId
    )}`;

    axiosInstance
      .get(url, { headers: { Accept: "application/json" }, timeout: 10000 })
      .then(({ data }) => {
        if (!alive) return;
        const lv =
          Number(
            data?.level ?? data?.result?.level ?? data?.data?.level ?? 1
          ) || 1;
        setLevel(clampLevel(lv));
      })
      .catch((err) => {
        if (!alive) return;
        console.warn("player-level-credits error:", err?.message);
        setLevel(1);
      })
      .finally(() => alive && setLoadingLevel(false));

    return () => {
      alive = false;
    };
  }, [userId]);

  const imgSrc = LEVEL_IMAGES[clampLevel(level)];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={local.root}>
        {/* bg */}
        <LinearGradient
          colors={["#FFFFFF", "#DDDDDD"]}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.gradientBg}
        />

        {/* HEADER: freccia + titolo */}
        <View style={[styles.headerWrap, { paddingTop: insets.top + 8 }]}>
          <View style={styles.headerRow}>
            <Pressable
              style={styles.backArrowBtn}
              onPress={goWallet} // 👈 ora porta sempre al Wallet
              accessibilityRole="button"
              accessibilityLabel="Torna al portafoglio"
            >
              <Image
                source={require("../../../../assets/icons/leftArrow.png")}
                style={styles.backArrowIcon}
                resizeMode="contain"
              />
            </Pressable>

            <Text style={styles.headerTitle}>Gemme</Text>
            <View style={styles.headerRightSpacer} />
          </View>
        </View>

        {/* contenuto scrollabile */}
        <ScrollView
          contentContainerStyle={{
            ...styles.container,
            paddingBottom: FOOTER_HEIGHT + Math.max(insets.bottom, 10),
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* pillola livello */}
          <View style={styles.levelPill}>
            {loadingLevel ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.levelPillText}>Livello {level}</Text>
            )}
          </View>

          {/* immagine del livello */}
          <View style={styles.levelImageWrap}>
            {loadingLevel ? (
              <ActivityIndicator style={{ marginTop: 16 }} />
            ) : (
              <Image
                source={imgSrc}
                style={styles.levelImage}
                resizeMode="contain"
              />
            )}
          </View>

          {/* GRIGLIA icone livelli (4 per riga) */}
          <View style={local.gridWrap}>
            {Array.from({ length: 16 }, (_, i) => i + 1).map((n, idx) => {
              const unlocked = n <= level;
              return (
                <View
                  key={n}
                  style={[
                    local.tile,
                    {
                      backgroundColor: bgForLevel(n),
                      width: TILE_W,
                      height: TILE_W,
                    },
                    (idx + 1) % 4 !== 0 && { marginRight: TILE_GAP },
                  ]}
                >
                  <Image
                    source={LEVEL_IMAGES[n]}
                    style={[local.tileImg, !unlocked && local.tileImgLocked]}
                    resizeMode="contain"
                  />

                  {!unlocked && (
                    <>
                      <BlurView
                        intensity={95}
                        tint="light"
                        style={local.blur}
                      />
                      <View style={local.tileOverlay} />
                    </>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Footer navigabile */}
        <Footer
          activeTab="portfolio"
          setActiveTab={(tab) => {
            if (tab === "portfolio") {
              // siamo già qui: vai al Wallet
              goWallet();
              return;
            }
            const target =
              tab === "play"
                ? "Main"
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

const local = StyleSheet.create({
  root: { flex: 1, position: "relative" },
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "center",
    marginTop: 16,
    paddingHorizontal: H_PADDING,
  },
  tile: {
    borderRadius: 16,
    marginBottom: TILE_GAP,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  tileImg: { width: "70%", height: "70%" },
  tileImgLocked: { opacity: 0.5 },
  blur: { ...StyleSheet.absoluteFillObject },
  tileOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
});
