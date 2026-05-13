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
            source={require("../../assets/images/stepThree.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Guadagna Crediti</Text>
          <Text style={styles.subtitle}>
            Completa le cacce al tesoro e raccogli crediti The Seekers.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepThree;
