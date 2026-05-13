import { useNavigation } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { Image, SafeAreaView, View } from "react-native";

import SpinnerLoader from "../../components/SpinnerLoader";
import styles from "../Splashscreen/LoadingScreen.styles";

// helper per token (vedi services/authTokens.js)
import {
  clearAuthTokens,
  loginWithRefreshToken,
} from "../../services/authTokens";

const LoadingScreen = () => {
  const navigation = useNavigation();

  useEffect(() => {
    console.log("LoadingScreen montata, controllo token...");

    (async () => {
      try {
        const accessToken = await SecureStore.getItemAsync("accessToken");
        const refreshToken = await SecureStore.getItemAsync("refreshToken");

        // Access token presente: l'utente è loggato almeno una volta.
        if (accessToken && refreshToken) {
          console.log("Access token presente.");
          // Chiamare api /refresh-token per verificare se è ancora valido ed effettuare
          const res = await loginWithRefreshToken();
          if (res.success) {
            console.log("Token refresh riuscito, utente loggato.");
            navigation.replace("Main");
          } else {
            console.log("Access token non valido.");
            navigation.replace("Login");
          }
        } else {
          console.log("Access token non presente.");
          navigation.replace("Login");
        }
      } catch (err) {
        console.log("Errore durante il controllo iniziale token:", err);
        await clearAuthTokens();
        navigation.replace("Welcome");
      }
    })();
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centered}>
        <Image
          source={require("../../assets/images/binoculars-success.png")}
          style={styles.image}
          resizeMode="contain"
        />
        <View style={{ marginTop: 30 }}>
          <SpinnerLoader />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LoadingScreen;
