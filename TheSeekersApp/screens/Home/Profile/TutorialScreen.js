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
import Footer from "../Play/Footer";

export default function Information() {
  const navigation = useNavigation();

  const options = [
    {
      title: "Introduzione",
      screen: "Tutorial",
      params: { viaMenu: true },
    },
    {
      title: "Caccia al tesoro",
      screen: "HuntTutorial",
      params: { viaMenu: true },
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable style={styles.backArrow} onPress={() => navigation.goBack()}>
          <Image
            source={require("../../../assets/icons/leftArrow.png")}
            style={styles.backArrowIcon}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Tutorial</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {options.map((item, index) => (
          <Pressable
            key={index}
            style={styles.option}
            onPress={() => navigation.navigate(item.screen, item.params)}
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
