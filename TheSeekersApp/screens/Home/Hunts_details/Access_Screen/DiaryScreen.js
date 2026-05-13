import React, {
  useLayoutEffect,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import {
  SafeAreaView,
  View,
  Pressable,
  Image,
  Text,
  StatusBar,
  ScrollView,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axiosInstance from "../../../../services/axiosInstance";
import s from "./DiaryScreen.styles";

const BG = "#B9F264";
const GREEN_LIGHT = "#9BEA53";
const completedPrefix = (huntId) => `step_completed:${huntId}:`;

export default function DiaryScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { huntId } = route.params ?? {};

  const [loading, setLoading] = useState(true);
  const [apiData, setApiData] = useState(null);
  const [completedPairs, setCompletedPairs] = useState([]); // [{trialIndex, enigmaIndex}]

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: "Diario",
      headerTitleAlign: "center",
      headerBackTitleVisible: false,
      headerTitleStyle: s.headerTitle,
      headerTitleContainerStyle: s.headerTitleWrap,
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: BG,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 0,
      },
      headerLeft: () => (
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            s.headerLeftBtn,
            pressed && s.headerLeftPressed,
          ]}
          android_ripple={{ color: "rgba(0,0,0,0.06)", borderless: true }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Torna indietro"
        >
          <Image
            source={require("../../../../assets/icons/leftArrow.png")}
            style={s.headerLeftImg}
            resizeMode="contain"
          />
        </Pressable>
      ),
      headerLeftContainerStyle: { paddingLeft: 8 },
    });
  }, [navigation]);

  // ------ loader centralizzato ------
  const load = useCallback(async () => {
    setLoading(true);
    try {
      // 1) API per leggere trials/enigmi
      let data = null;
      if (huntId != null) {
        const res = await axiosInstance.get(
          `/api/treasure-hunts/playable/${encodeURIComponent(huntId)}`
        );
        data = res?.data ?? null;
      }

      // 2) chiavi delle tappe completate
      const keys = await AsyncStorage.getAllKeys();
      const prefix = completedPrefix(huntId);
      const huntKeys = keys.filter((k) => k.startsWith(prefix));

      const pairs = new Set();
      for (const k of huntKeys) {
        // step_completed:{huntId}:{trial}:{enigma}
        const parts = k.split(":");
        const trialIdx = Number(parts[2]);
        const enigmaIdx = Number(parts[3]);
        if (Number.isFinite(trialIdx) && Number.isFinite(enigmaIdx)) {
          pairs.add(`${trialIdx}:${enigmaIdx}`);
        }
      }

      setApiData(data);
      setCompletedPairs(
        Array.from(pairs)
          .map((p) => {
            const [t, e] = p.split(":").map((n) => Number(n));
            return { trialIndex: t, enigmaIndex: e };
          })
          .sort(
            (a, b) =>
              a.trialIndex - b.trialIndex || a.enigmaIndex - b.enigmaIndex
          )
      );
    } finally {
      setLoading(false);
    }
  }, [huntId]);

  // al mount
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!alive) return;
      await load();
    })();
    return () => {
      alive = false;
    };
  }, [load]);

  // al focus (es. dopo una risposta corretta)
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!active) return;
        await load();
      })();
      return () => {
        active = false;
      };
    }, [load])
  );

  // ------ costruisci pillole ------
  const pills = useMemo(() => {
    if (!apiData || !completedPairs?.length) return [];
    const out = [];
    completedPairs.forEach(({ trialIndex, enigmaIndex }, i) => {
      const trial = apiData?.treasureTrials?.[trialIndex];
      const enigma = trial?.enigmas?.[enigmaIndex];

      // culturalInsight: PRIORITÀ trial -> fallback enigma
      const insight =
        (trial?.culturalInsight && String(trial.culturalInsight).trim()) ||
        (enigma?.culturalInsight && String(enigma.culturalInsight).trim()) ||
        "";

      if (!insight) return; // evita box vuoti

      out.push({
        n: i + 1, // progressivo visuale
        title: `Tappa ${i + 1}`,
        text: insight,
      });
    });
    return out;
  }, [apiData, completedPairs]);

  const hasPills = pills.length > 0;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      <View style={s.imageBlock}>
        <Image
          source={require("../../../../assets/images/pergamena.png")}
          style={s.image}
          resizeMode="contain"
          accessible
          accessibilityLabel="Pergamena del diario"
        />
        <View style={s.overlayBox} accessibilityRole="text">
          <Text style={s.overlayText}>
            Qui trovi tutte le pillole di cultura acquisite{"\n"}
            durante la caccia al tesoro.
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={s.contentCenter}>
          <Text style={s.placeholderText}>Caricamento…</Text>
        </View>
      ) : hasPills ? (
        <ScrollView
          contentContainerStyle={s.pillsContainer}
          showsVerticalScrollIndicator={false}
        >
          {pills.map((p) => (
            <View
              key={p.n}
              style={s.pillCard}
              accessible
              accessibilityLabel={`Pillola cultura ${p.title}`}
            >
              <Text style={s.pillTitle}>{p.title}</Text>
              <Text style={s.pillText}>{p.text}</Text>
            </View>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      ) : (
        <View style={s.contentCenter}>
          <Text style={s.placeholderText}>Ancora nessuna pillola raccolta</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
