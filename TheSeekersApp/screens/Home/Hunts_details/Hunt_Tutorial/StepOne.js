import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import styles from "./StepOne.styles";

const StepOne = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../../../assets/images/stepOneH.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Segui gli indizi</Text>
          <Text style={styles.subtitle}>
            La caccia al tesoro è un viaggio a tappe!{"\n"}Segui l'indizio per
            trovare il luogo giusto.{"\n"}Solo raggiungendo la destinazione
            potrai{"\n"}procedere con l'avventura.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default StepOne;
