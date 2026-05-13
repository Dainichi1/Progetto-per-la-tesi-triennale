// StepThree.js
import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepThree.styles";

const StepThree = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../../../assets/images/stepThreeH.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Oggetti e zaino</Text>
          <Text style={styles.subtitle}>
            Alla fine di alcune tappe raccoglierai oggetti{"\n"}che restano nel
            tuo zaino. Potrebbero{"\n"}rivelarsi essenziali per risolvere gli
            enigmi delle{"\n"}tappe successive!
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepThree;
