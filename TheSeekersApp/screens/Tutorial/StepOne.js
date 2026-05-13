import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepOne.styles";

const StepOne = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../assets/images/stepOne.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Unisciti a The Seekers</Text>
          <Text style={styles.subtitle}>
            Inizia a giocare e conoscere la storia{"\n"}attraverso un'esperienza
            immersiva.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepOne;
