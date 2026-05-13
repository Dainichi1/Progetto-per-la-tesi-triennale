import React from "react";
import { SafeAreaView, View, Text, Image, BackHandler } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import axiosInstance from "../../../../../services/axiosInstance";
import s from "./ClosingMessage.styles";
import GradientButton from "../../../../../components/GradientButton";

export default function ClosingMessage() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const params = route?.params ?? {};
  const allowExitRef = React.useRef(false); // usciamo solo quando premi "Avanti"

  const huntId =
    params?.huntId ??
    params?.id ??
    params?.treasureHuntId ??
    params?.treasureHunt?.id ??
    null;

  const routeTitle = (
    params?.title ??
    params?.huntTitle ??
    params?.treasureHunt?.title ??
    ""
  )
    .toString()
    .trim();

  const [apiData, setApiData] = React.useState(null);
  const [loading, setLoading] = React.useState(Boolean(huntId) && !routeTitle);

  // BLOCCO BACK (Android hardware + iOS/Android pop/gesture)
  useFocusEffect(
    React.useCallback(() => {
      allowExitRef.current = false;

      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return; // consenti uscita solo quando sbloccata
        e.preventDefault();
      });

      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true // consumiamo l'evento
      );

      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation])
  );

  // Header/gesture: fullscreen, niente swipe-back
  React.useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      gestureEnabled: false,
      headerBackVisible: false,
      headerLeft: () => null,
    });
  }, [navigation]);

  // Carica dati per titolo/tesoro
  React.useEffect(() => {
    let alive = true;

    if (!huntId) {
      setLoading(false);
      return;
    }
    if (routeTitle) setLoading(false); // mostro comunque il titolo da route

    (async () => {
      try {
        const url = `/api/treasure-hunts/playable/${encodeURIComponent(
          huntId
        )}`;
        const { data } = await axiosInstance.get(url);
        if (!alive) return;
        setApiData(data ?? null);
      } catch (e) {
        console.log("[ClosingMessage] fetch err:", e?.message || e);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [huntId, routeTitle]);

  const displayTitle = React.useMemo(
    () => (apiData?.title ?? routeTitle ?? "").toString().trim(),
    [apiData?.title, routeTitle]
  );

  const treasureText = React.useMemo(
    () => (apiData?.treasure ?? "").toString().trim(),
    [apiData?.treasure]
  );

  const onNext = React.useCallback(() => {
    allowExitRef.current = true; // sblocca uscita per la navigazione controllata
    navigation.navigate("ClosingMessageII", { huntId });
  }, [navigation, huntId]);

  return (
    <SafeAreaView
      style={[s.safe, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      {/* BACKGROUND */}
      <Image
        source={require("../../../../../assets/images/finalMessageImage.png")}
        style={s.bgImage}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        pointerEvents="none"
      />

      <View style={[s.container, { paddingTop: 120 }]}>
        <Text style={s.bigMessage}>
          Hai completato{"\n"}
          <Text style={s.huntTitle}>
            {loading ? "…" : displayTitle || "la caccia"}
          </Text>
        </Text>

        {!!treasureText && (
          <>
            <Text style={s.treasureLead}>Ecco a te il tesoro:</Text>
            <Text style={s.treasureText}>{treasureText}</Text>
          </>
        )}

        <View style={s.buttonWrap}>
          <GradientButton title="Avanti" onPress={onNext} />
        </View>
      </View>
    </SafeAreaView>
  );
}
