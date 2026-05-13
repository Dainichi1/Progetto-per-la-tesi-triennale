import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
} from "react-native";
import styles from "./Information.styles";
import { useNavigation } from "@react-navigation/native";
import Footer from "../../Home/Play/Footer";
import { Linking } from "react-native";

export default function Information() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable style={styles.backArrow} onPress={() => navigation.goBack()}>
          <Image
            source={require("../../../assets/icons/leftArrow.png")}
            style={styles.backArrowIcon}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Informazioni</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {[
          {
            title: "Informativa sulla privacy",
            url: "https://hub.theseekers.it/Home/Privacy",
          },
          {
            title: "Termini e condizioni",
            url: "https://hub.theseekers.it/Home/Terms",
          },
          { title: "Crediti", navigateTo: "Credits" },
          { title: "Informazioni app", navigateTo: "AppInfo" },
        ].map((item, index) => (
          <Pressable
            key={index}
            style={styles.option}
            onPress={() => {
              if (item.url) {
                Linking.openURL(item.url);
              } else if (item.navigateTo) {
                navigation.navigate(item.navigateTo);
              }
            }}
          >
            <Text style={styles.optionText}>{item.title}</Text>
            <Image
              source={require("../../../assets/icons/arrow.png")}
              style={styles.arrowIcon}
            />
          </Pressable>
        ))}
      </ScrollView>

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
