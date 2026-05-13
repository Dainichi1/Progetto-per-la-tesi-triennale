import React, { useEffect, useState } from "react";
import { View, Text, Image, ActivityIndicator, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import axiosInstance from "../../../services/axiosInstance";
import styles from "./HomeGames.styles";
import HorizontalCardSlider from "./HorizontalCardSlider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

/* Helpers per costruire URL assoluti */
const BASE = "https://hub.theseekers.it";
const toFullUrl = (path) => {
  if (!path) return null;
  let url = String(path).trim();
  if (url.startsWith("//")) url = "https:" + url;
  if (!/^https?:\/\//i.test(url)) {
    url = BASE + (url.startsWith("/") ? "" : "/") + url;
  }
  return encodeURI(url);
};

const normalizeMyHunt = (item) => {
  const candidate =
    item?.imagePath ??
    item?.imageUrl ??
    item?.coverImageUrl ??
    item?.cover ??
    null;
  return { ...item, _imageUrl: toFullUrl(candidate) };
};

const normalizeRecent = (item) => {
  const candidate =
    item?.imageUrl ??
    item?.imagePath ??
    item?.coverImageUrl ??
    item?.cover ??
    null;
  return { ...item, imageUrl: toFullUrl(candidate) };
};

export default function HomeGames({ userId, isMock = false }) {
  const [myHunts, setMyHunts] = useState([]);
  const [recentHunts, setRecentHunts] = useState([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  useEffect(() => {
    let alive = true;

    if (!userId) {
      setMyHunts([]);
      setRecentHunts([]);
      setLoading(false);
      return () => {
        alive = false;
      };
    }

    setLoading(true);

    axiosInstance
      .get(`/api/treasure-hunts/players/${userId}/home`)
      .then(({ data }) => {
        if (!alive) return;
        const myRaw = data?.treasureHuntHomeListItemDtos ?? [];
        const recRaw = data?.treasureHuntMostRecentListItemDtos ?? [];
        const my = (isMock ? mockData() : myRaw).map(normalizeMyHunt);
        const recent = (isMock ? mockData() : recRaw).map(normalizeRecent);
        setMyHunts(my);
        setRecentHunts(recent);
      })
      .catch(() => {
        if (!alive) return;
        setMyHunts([]);
        setRecentHunts([]);
      })
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [userId, isMock]);

  if (loading) return <ActivityIndicator style={{ marginTop: 24 }} />;

  const handleOpenHunt = (hunt) =>
    navigation.navigate("ACacciaDiIndizi", {
      huntId: hunt.id,
      playerId: userId,
      hunt,
    });

  return (
    // Contenuto semplice, ci pensa lo ScrollView del genitore
    <View style={{ paddingBottom: Math.max(insets.bottom, 4) + 8 }}>
      {/* Cacce recenti */}
      <HorizontalCardSlider hunts={recentHunts} onPressHunt={handleOpenHunt} />

      {/* Sezione i miei giochi */}
      <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
        I miei giochi
      </Text>

      {myHunts.length === 0 ? (
        <Text style={styles.emptyMessage}>
          Non hai ancora giocato a nessuna caccia al tesoro.{"\n"}Corri a
          provarne una!
        </Text>
      ) : (
        myHunts.map((hunt, idx) => (
          <MyHuntCard
            key={hunt.id}
            hunt={hunt}
            onPress={() => handleOpenHunt(hunt)}
            // un po' di spazio solo tra le card
            style={{ marginBottom: idx === myHunts.length - 1 ? 8 : 12 }}
          />
        ))
      )}
    </View>
  );
}

function mockData() {
  return [
    {
      id: 1,
      title: "Le Montagne parlanti",
      location: "Monte Sibilla",
      imagePath: null,
    },
    {
      id: 2,
      title: "Caccia al tesoro a Firenze",
      location: "Firenze",
      imagePath: null,
    },
    {
      id: 3,
      title: "Avventura al Colosseo",
      location: "Roma",
      imagePath: null,
    },
  ];
}

/* CARD “CACCE RECENTI” */
export function RecentHuntCard({ hunt, onPress }) {
  const {
    title,
    firstMunicipality,
    durationHours = 0,
    durationMinutes = 0,
    credits,
    imageUrl,
  } = hunt;

  const [pressed, setPressed] = React.useState(false);

  const renderDuration = () => {
    const parts = [];
    if (durationHours > 0)
      parts.push(`${durationHours} ${durationHours === 1 ? "ora" : "ore"}`);
    if (durationMinutes > 0) parts.push(`${durationMinutes} minuti`);
    return parts.length ? `Durata ${parts.join(" ")}` : "Durata variabile";
  };

  return (
    <View style={styles.cardWrapper}>
      <Pressable
        style={styles.card}
        onPress={() => {
          setPressed(true);
          setTimeout(() => setPressed(false), 200);
          onPress?.(); // apre la stessa schermata dei "miei giochi"
        }}
      >
        <View
          style={[
            styles.cardBorder,
            { borderColor: pressed ? "#E7B87B" : "#A9F24A" },
          ]}
        />
        <LinearGradient
          colors={pressed ? ["#FFFFFF00", "#F9F4EB"] : ["#FFFFFF00", "#F4FEE9"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.bottomGradient}
        />
        <View style={styles.imageContainer}>
          <Image
            source={
              imageUrl
                ? { uri: imageUrl, cache: "force-cache" }
                : require("../../../assets/images/castle.png")
            }
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>Caccia al Tesoro</Text>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>{title ?? "Titolo non disponibile"}</Text>
          <Text style={styles.location}>{firstMunicipality ?? "Località"}</Text>
          <Text style={styles.duration}>{renderDuration()}</Text>
        </View>

        <View
          style={[
            styles.priceContainer,
            pressed && { backgroundColor: "#E5B16F" },
          ]}
        >
          <View style={styles.priceWrapper}>
            <Text style={styles.credits}>{credits ?? 0}</Text>
          </View>
          <View style={styles.coinWrapper}>
            <Image
              source={require("../../../assets/images/coin.png")}
              style={styles.coinIcon}
            />
          </View>
        </View>
      </Pressable>
    </View>
  );
}

/* CARD “I MIEI GIOCHI” */
function MyHuntCard({ hunt, onPress, style }) {
  const { id, title, location, _imageUrl } = hunt;

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: "#ECECEC" }}
      style={[styles.myCard, style]}
      testID={`my-hunt-card-${id}`}
    >
      <View style={styles.myImageWrapper}>
        <Image
          source={
            _imageUrl
              ? { uri: _imageUrl, cache: "force-cache" }
              : require("../../../assets/images/castle-arrow.png")
          }
          style={styles.castleImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.contentWrapper}>
        <View style={styles.label}>
          <Text style={styles.labelText}>Caccia al Tesoro</Text>
        </View>
        <Text style={styles.cardTitle}>
          {title ?? "Titolo non disponibile"}
        </Text>
        <Text style={styles.cardSubtitle}>{location ?? "Località"}</Text>
      </View>
    </Pressable>
  );
}
