import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  Pressable,
  Linking,
} from "react-native";
import styles from "./AppInfo.styles";
import { useNavigation } from "@react-navigation/native";
import Footer from "../../Home/Play/Footer";
import appInfo from "../../../package.json";

export default function AppInfo() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backArrow} onPress={() => navigation.goBack()}>
          <Image
            source={require("../../../assets/icons/leftArrow.png")}
            style={styles.backArrowIcon}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Informazioni app</Text>
      </View>

      {/* Contenuto */}
      <View style={styles.content}>
        <Text style={styles.appName}>The Seekers</Text>
        <Text style={styles.appVersion}>Versione {appInfo.version}</Text>

        <Image
          source={require("../../../assets/images/binoculars-success.png")}
          style={styles.appImage}
          resizeMode="contain"
        />

        <Text style={styles.companyName}>Campogiano S.r.l.</Text>

        <Pressable onPress={() => Linking.openURL("https://www.theseekers.it")}>
          <Text style={styles.websiteLink}>Visita il sito ufficiale</Text>
        </Pressable>
      </View>

      <Footer
        activeTab="profile"
        setActiveTab={(tab) => {
          if (tab === "profile") return;

          const targetScreen =
            tab === "play"
              ? "Main"
              : tab === "portfolio"
              ? "Main"
              : "ProfileScreen";

          navigation.reset({
            index: 0,
            routes: [{ name: targetScreen }],
          });
        }}
      />
    </SafeAreaView>
  );
}
