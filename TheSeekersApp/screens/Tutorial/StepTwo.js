import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepTwo.styles";

const StepTwo = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../assets/images/stepTwo.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Immergiti</Text>
          <Text style={styles.subtitle}>
            Segui gli indizi, metti alla prova il tuo ingegno risolvendo enigmi
            e lanciati alla ricerca di tesori nascosti.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepTwo;
