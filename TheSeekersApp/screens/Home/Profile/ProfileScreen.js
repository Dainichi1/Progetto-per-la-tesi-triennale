import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  Share,
  ScrollView,
  Switch,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import styles from "./ProfileScreen.styles";
import { decodeJWT } from "../../../utils/decodeJWT";
import LogoutModal from "../Profile/LogoutModal";
import { useNavigation } from "@react-navigation/native";
import Footer from "../../Home/Play/Footer";

export default function ProfileScreen() {
  const [profileImage, setProfileImage] = useState(null);
  const [nickname, setNickname] = useState("");
  const [level, setLevel] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync("accessToken");
      if (token) {
        const decoded = decodeJWT(token);
        if (decoded?.avatar) {
          const fullUrl = `https://hub.theseekers.it${decoded.avatar}`;
          setProfileImage(fullUrl);
        }
        if (decoded?.unique_name) {
          setNickname(decoded.unique_name);
        }
        if (decoded?.level) {
          setLevel(decoded.level);
        }
      }
    })();
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "Scarica anche tu l'app di The Seekers!\nhttps://theseekers.it",
      });
    } catch (error) {
      console.error("Errore nella condivisione:", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#FFFFFF", "#DDDDDD"]}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 100,
            justifyContent: "flex-start",
            alignItems: "center",
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Titolo */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Cercatore</Text>
          </View>

          {/* Avatar utente */}
          <View style={styles.avatarContainer}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>F</Text>
              </View>
            )}
          </View>

          {/* Nickname */}
          <Text style={styles.nickname}>{nickname}</Text>

          {/* Badge Livello */}
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>Livello {level}</Text>
            <Image
              source={require("../../../assets/images/gemme.png")}
              style={styles.gemImage}
              resizeMode="contain"
            />
          </View>

          {/* Share Box */}
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.shareBox,
              pressed && { backgroundColor: "#A5C27A" },
            ]}
          >
            <View style={styles.shareIconContainer}>
              <Image
                source={require("../../../assets/images/share.png")}
                style={styles.shareIcon}
                resizeMode="contain"
              />
            </View>

            <View style={styles.shareTextContainer}>
              <Text style={styles.shareTitle}>Invita a giocare</Text>
              <Text style={styles.shareSubtitle}>
                Condividi il link di invito ai tuoi amici{"\n"}
                per giocare a The Seekers
              </Text>
            </View>
          </Pressable>

          {/* Lista Box con testi */}
          <View style={styles.boxList}>
            {[
              {
                title: "Dati profilo",
                subtitle: "I tuoi dati utente",
                icon: require("../../../assets/icons/Profile.png"),
                action: () => navigation.navigate("ProfileData"),
              },
              {
                title: "Tutorial",
                subtitle: "Rivedi i tutorial di gioco",
                icon: require("../../../assets/icons/questionMArk.png"),
                action: () => navigation.navigate("TutorialScreen"),
              },
              {
                title: "Preferiti",
                subtitle: "Elenco giochi salvati",
                icon: require("../../../assets/icons/Favorite.png"),
                titleColor: "#8C8E93",
                subtitleColor: "#ABABAB",
                subtitleSize: 11,
              },
              {
                title: "Sicurezza",
                subtitle: "Invita i tuoi amici",
                icon: require("../../../assets/icons/Shield.png"),
                titleColor: "#8C8E93",
                subtitleColor: "#ABABAB",
                subtitleSize: 11,
              },
              {
                title: "Notifiche",
                subtitle: "Attiva/disattiva notifiche",
                icon: require("../../../assets/icons/notifications.png"),
                titleColor: "#8C8E93",
                subtitleColor: "#ABABAB",
                subtitleSize: 11,
              },
              {
                title: "Informazioni",
                subtitle: "Informazioni su The Seekers",
                icon: require("../../../assets/icons/InfoIcon.png"),
                action: () => navigation.navigate("Information"),
              },
              {
                title: "Disconnessione",
                subtitle: "Esci dall'applicazione",
                icon: require("../../../assets/icons/Logout.png"),
                action: () => setShowLogoutModal(true),
              },
            ].map((item, index) => {
              const content = (
                <View style={styles.optionContent}>
                  <View style={styles.optionIconPlaceholder}>
                    {item.icon && (
                      <Image
                        source={item.icon}
                        style={styles.optionIcon}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                  <View>
                    <Text
                      style={[
                        styles.optionTitle,
                        item.titleColor && { color: item.titleColor },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.optionSubtitle,
                        item.subtitleColor && { color: item.subtitleColor },
                        item.subtitleSize && { fontSize: item.subtitleSize },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>
                  {item.title === "Notifiche" ? (
                    <Switch
                      value={notificationsEnabled}
                      onValueChange={setNotificationsEnabled}
                      trackColor={{ false: "#E0E0E0", true: "#64912B" }}
                      thumbColor={notificationsEnabled ? "#FFFFFF" : "#ABABAB"}
                      ios_backgroundColor="#E0E0E0"
                      style={{
                        marginLeft: "auto",
                        transform: [{ scaleX: 1.25 }, { scaleY: 1.25 }],
                      }}
                    />
                  ) : (
                    <Image
                      source={require("../../../assets/icons/arrow.png")}
                      style={styles.arrowIcon}
                      resizeMode="contain"
                    />
                  )}
                </View>
              );

              return (
                <View key={index} style={styles.optionBox}>
                  {item.action ? (
                    <Pressable onPress={item.action}>{content}</Pressable>
                  ) : (
                    content
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>

        <LogoutModal
          visible={showLogoutModal}
          onCancel={() => setShowLogoutModal(false)}
          onConfirm={async () => {
            await SecureStore.deleteItemAsync("accessToken");
            setShowLogoutModal(false);
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          }}
        />
      </View>

      <Footer
        activeTab="profile"
        setActiveTab={(tab) => {
          if (tab === "profile") return;

          const targetScreen =
            tab === "play"
              ? "Main"
              : tab === "portfolio"
              ? "WalletScreen"
              : "ProfileScreen";

          navigation.navigate(targetScreen); // invece di reset
        }}
      />
    </SafeAreaView>
  );
}
