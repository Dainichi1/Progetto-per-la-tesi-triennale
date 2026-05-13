import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientButton from "../../components/GradientButton";
import FlatButton from "../../components/FlatButtonAccess";
import { useNavigation } from "@react-navigation/native";
import styles from "./WelcomeScreen.styles";

const WelcomeScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.imageContainer}>
        <Image
          source={require("../../assets/images/avatar2.png")}
          style={styles.image}
          resizeMode="contain"
        />
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Benvenuto in{"\n"}The seekers</Text>
          <Text style={styles.subtitle}>
            Esplora nuove città giocando e guadagna crediti da poter utilizzare
            nelle attività.
          </Text>
        </View>
        <View style={styles.buttonRow}>
          <GradientButton
            title="Login"
            onPress={() => navigation.navigate("Login")}
          />
          <FlatButton
            title="Registrati"
            onPress={() => navigation.navigate("RegistrationScreen")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;
