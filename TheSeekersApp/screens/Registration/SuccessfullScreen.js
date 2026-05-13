import React from "react";
import { View, Text, SafeAreaView, Image } from "react-native";
import GradientButtonWelcome from "../../components/GradientButtonWelcome";
import { useNavigation } from "@react-navigation/native";
import styles from "./SuccessfullScreen.styles";

const Successfull = () => {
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
          <Text style={styles.title}>Congratulazioni</Text>
          <Text style={styles.subtitle}>
            Registrazione avvenuta con successo!{"\n\n"}
            Abbiamo inviato una mail all'indirizzo da te specificato.{"\n\n"}
            Segui il link fornito all'interno della mail per completare la tua
            registrazione.
          </Text>
        </View>

        <View style={styles.button}>
          <GradientButtonWelcome
            title="Vai al login"
            onPress={() => navigation.navigate("Login")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default Successfull;
