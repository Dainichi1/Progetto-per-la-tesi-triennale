// StepFour.js
import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepFour.styles";

const StepFour = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../../../assets/images/stepFourH.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Errori e crediti</Text>
          <Text style={styles.subtitle}>
            Ad ogni errore commesso perderai un credito{"\n"}in palio.{"\n"}Ma
            non preoccuparti! Una volta terminati i{"\n"}crediti in palio potrai
            continuare l'avventura.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepFour;
