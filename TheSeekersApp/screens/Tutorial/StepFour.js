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
            source={require("../../assets/images/stepFour.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Riscatta i Coupon</Text>
          <Text style={styles.subtitle}>
            Converti i tuoi crediti in Coupon spendibili negli esercenti
            convenzionati.{"\n"}Trovi l'elenco nel tuo portafoglio.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepFour;
