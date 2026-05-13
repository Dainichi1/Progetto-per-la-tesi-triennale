import React from "react";
import { SafeAreaView, View, Text, Image } from "react-native";
import GradientButton from "../../components/GradientButtonWelcome";
import { useNavigation } from "@react-navigation/native";
import styles from "../Registration/SuccessfullScreen.styles";

const FirstLoginScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../assets/images/binoculars-success.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>Congratulazioni!</Text>
          <Text style={styles.subtitle}>
            Benvenuto nel mondo di The Seekers.{"\n"}
            Inizia a giocare e guadagnare punteggi!
          </Text>
        </View>

        <View style={styles.button}>
          <GradientButton
            title="Entra"
            onPress={() => navigation.replace("Tutorial")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default FirstLoginScreen;
