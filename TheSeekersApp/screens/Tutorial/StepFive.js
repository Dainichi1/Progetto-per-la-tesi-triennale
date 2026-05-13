// StepFive.js
import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepFive.styles";

const StepFive = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../assets/images/stepFive.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Avanza di livello</Text>
          <Text style={styles.subtitle}>
            Sblocca tutte le gemme The Seekers.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepFive;
