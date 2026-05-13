import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepTwo.styles";

const StepTwo = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../../../assets/images/stepTwoH.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Tappe ed enigmi</Text>
          <Text style={styles.subtitle}>
            Ad ogni tappa ti aspetta una sfida: dovrai {"\n"}risolvee uno o più
            enigmi per avanzare.{"\n"}Ma attenzione! Puoi trovare la soluzione
            {"\n"}solo se sei nel posto giusto.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepTwo;
