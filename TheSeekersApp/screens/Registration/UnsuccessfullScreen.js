import React from "react";
import { View, Text, StyleSheet, SafeAreaView, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import styles from "./UnsuccessfullScreen.styles";
import GradientButtonRed from "../../components/GradientButtonRed";

const UnsuccessfullScreen = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Image
            source={require("../../assets/images/binoculars-unsuccess.png")}
            style={styles.image}
            resizeMode="contain"
          />
          <Text style={styles.title}>C'è stato qualche errore</Text>
          <Text style={styles.subtitle}>
            Prova a compilare il form o accedi con un altro account
          </Text>
        </View>

        <View style={styles.button}>
          <GradientButtonRed
            title="Riprova"
            onPress={() => navigation.navigate("Login")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default UnsuccessfullScreen;
