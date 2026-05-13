import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  BackHandler,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./ClosingMessageII.styles";
import GradientButton from "../../../../../components/GradientButton";

export default function ClosingMessageII() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { params = {} } = useRoute();
  const allowExitRef = React.useRef(false);

  const huntId =
    params?.huntId ??
    params?.id ??
    params?.treasureHuntId ??
    params?.treasureHunt?.id ??
    null;

  // prova a recuperare anche il treasureHuntGameId se è stato propagato
  const thGameIdFromRoute =
    params?.treasureHuntGameId ?? params?.treasureHuntGame?.id ?? null;

  const [apiData, setApiData] = React.useState(null);
  const [loading, setLoading] = React.useState(Boolean(huntId));

  // BLOCCO BACK (Android hardware + iOS/Android pop/gesture)
  useFocusEffect(
    React.useCallback(() => {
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

  // Header/gesture: full-screen, niente swipe-back
  React.useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      gestureEnabled: false,
      headerBackVisible: false,
      headerLeft: () => null,
    });
  }, [navigation]);

  // Fetch dati playable (per closingMessage e riepilogo)
  React.useEffect(() => {
    let alive = true;
    if (!huntId) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const url = `/api/treasure-hunts/playable/${encodeURIComponent(
          huntId
        )}`;
        const { data } = await axiosInstance.get(url);
        if (!alive) return;
        setApiData(data ?? null);
      } catch (e) {
        console.log("[ClosingMessageII] fetch err:", e?.message || e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  const closingMessage = React.useMemo(
    () => (apiData?.closingMessage ?? "").toString().trim(),
    [apiData?.closingMessage]
  );

  // treasureHuntGameId dalla route o dall'API (se presente)
  const treasureHuntGameId =
    thGameIdFromRoute ??
    apiData?.treasureHuntGameId ??
    apiData?.treasureHuntGame?.id ??
    null;

  const onNext = React.useCallback(() => {
    allowExitRef.current = true;

    const startingLocationName =
      apiData?.startingLocationName ?? apiData?.startingLocation?.name ?? null;

    const startingPositionLabel =
      apiData?.startingPositionLabel ??
      apiData?.startingPosition?.label ??
      null;

    const durationMinutes = [
      apiData?.durationMinutes,
      apiData?.durationInMinutes,
      apiData?.duration,
    ]
      .map((v) => Number(v))
      .find((n) => Number.isFinite(n) && n > 0);

    navigation.navigate("FinalSummary", {
      huntId,
      treasureHuntGameId,
      title: apiData?.title,
      startingLocationName,
      startingPositionLabel,
      durationMinutes,
    });
  }, [navigation, huntId, treasureHuntGameId, apiData]);

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={[
          s.scrollContent,
          {
            paddingTop: 16 + insets.top,
            paddingBottom: 24 + insets.bottom,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        alwaysBounceVertical
        bounces
      >
        {/* testo in alto dal campo 'closingMessage' */}
        {!!closingMessage && (
          <Text style={s.closingText}>{loading ? "…" : closingMessage}</Text>
        )}

        {/* immagine al centro */}
        <Image
          source={require("../../../../../assets/images/treasure.png")}
          style={s.heroImage}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />

        {/* bottone Avanti gradient */}
        <View style={s.buttonWrap}>
          <GradientButton title="Avanti" onPress={onNext} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
