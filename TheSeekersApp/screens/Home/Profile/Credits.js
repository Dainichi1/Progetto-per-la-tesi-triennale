import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  Pressable,
  Linking,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SvgUri } from "react-native-svg";
import styles from "./Credits.styles";
import Footer from "../../Home/Play/Footer";

export default function Credits() {
  const navigation = useNavigation();

  // URI dell'asset SVG locale (senza transformer)
  const loghiSvgUri = Image.resolveAssetSource(
    require("../../../assets/icons/loghi.svg")
  ).uri;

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
        <Text style={styles.headerTitle}>Crediti</Text>
      </View>

      {/* Contenuto statico (no scroll) */}
      <View style={styles.container}>
        <Text style={styles.sectionTitle}>Team progettazione</Text>

        <Text style={styles.label}>Sviluppo app</Text>
        <Pressable onPress={() => Linking.openURL("https://www.theseekers.it")}>
          <Image
            source={require("../../../assets/icons/ksLogo.png")}
            style={styles.ksLogo}
            resizeMode="contain"
          />
        </Pressable>

        <Text style={styles.label}>UI/UX Design</Text>
        <Text style={styles.value}>Riccardo Mecozzi</Text>

        <Text style={styles.label}>Illustrazioni</Text>
        <Text style={styles.value}>Matteo Brasili</Text>

        <Text style={styles.label}>Initial prototyping</Text>
        <Text style={styles.value}>Nicola Del Giudice</Text>
      </View>

      {/* Blocco finanziatori */}
      <View style={styles.financialContainer}>
        <Text style={styles.financialTitle}>Progetto finanziato da</Text>
        <View style={styles.financialLogoBox}>
          <SvgUri
            uri={loghiSvgUri}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
          />
        </View>
      </View>

      {/* Footer tabs */}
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
          navigation.navigate(targetScreen);
        }}
      />
    </SafeAreaView>
  );
}
