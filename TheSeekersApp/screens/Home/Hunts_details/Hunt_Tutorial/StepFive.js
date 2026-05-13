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
            source={require("../../../../assets/images/stepFiveH.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Un piccolo aiuto</Text>
          <Text style={styles.subtitle}>
            Hai a disposizione un aiuto per egni enigma, ma{"\n"}attenzione: per
            sbloccarlo dovrai rinunciare a{"\n"}un credito in palio, quindi
            usalo con saggezza.{"\n"}Un consiglio: alla fine di ogni tappa
            controlla{"\n"}sempre il tuo Diario, perchè raccoglie{"\n"}
            informazioni preziose per avanzare nel gioco.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepFive;
