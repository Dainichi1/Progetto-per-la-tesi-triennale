import React from "react";
import { SafeAreaView, View, ScrollView, StyleSheet } from "react-native";
import Header from "./Header";
import Footer from "./Footer";
import HomeGames from "./HomeGames";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../../../App";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HEADER_PADDING_TOP = 60;
const HEADER_PADDING_BOTTOM = 20;
const FOOTER_HEIGHT = 61; // altezza reale del footer (fisso)

export default function PlayScreen({ onSearchPress }) {
  const { userId } = useAuth();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.root}>
        <LinearGradient
          colors={["#FFFFFF", "#DDDDDD"]}
          start={{ x: 0.5, y: 0.2 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <Header onSearchPress={onSearchPress} />

        <ScrollView
          contentContainerStyle={{
            paddingTop: HEADER_PADDING_TOP + HEADER_PADDING_BOTTOM,
            // buffer = altezza footer + un piccolo margine + safe-area
            paddingBottom: FOOTER_HEIGHT + Math.max(insets.bottom, -20),
          }}
          showsVerticalScrollIndicator={false}
        >
          {userId && <HomeGames userId={userId} isMock={false} />}
        </ScrollView>

        <Footer
          activeTab="play"
          setActiveTab={(tab) => {
            if (tab === "play") return;
            const target =
              tab === "portfolio"
                ? "WalletScreen"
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

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  root: { flex: 1, position: "relative" },
});
