import React, { createContext, useContext, useEffect, useState } from "react";
import { View, Platform } from "react-native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import * as SecureStore from "expo-secure-store";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as NavigationBar from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import AppNavigator from "./navigation/AppNavigator";
import AndroidNavBarBackdrop from "./components/AndroidNavBarBackdrop";
import IOSStatusBarBackdrop from "./components/IOSStatusBarBackdrop";

export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Evita che lo splash si chiuda subito
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  // Font
  const [fontsLoaded] = useFonts({
    "DMSans-Bold": require("./assets/fonts/DMSans-Bold.ttf"),
    "DMSans-SemiBold": require("./assets/fonts/DMSans-SemiBold.ttf"),
    "DMSans-Medium": require("./assets/fonts/DMSans-Medium.ttf"),
    "DMSans-Regular": require("./assets/fonts/DMSans-Regular.ttf"),
    "DMSans-Italic": require("./assets/fonts/DMSans-Italic.ttf"),
    "Manrope-Bold": require("./assets/fonts/Manrope-Bold.ttf"),
    "Manrope-ExtraBold": require("./assets/fonts/Manrope-ExtraBold.ttf"),
    "Manrope-SemiBold": require("./assets/fonts/Manrope-SemiBold.ttf"),
    "Manrope-Medium": require("./assets/fonts/Manrope-Medium.ttf"),
    "Manrope-Regular": require("./assets/fonts/Manrope-Regular.ttf"),
    "Poppins-Regular": require("./assets/fonts/Poppins-Regular.ttf"),
  });

  const [userId, setUserId] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);

  // Config NavigationBar (Android): NERA, icone chiare, nessun overlay
  useEffect(() => {
    if (Platform.OS === "android") {
      (async () => {
        try {
          await NavigationBar.setBackgroundColorAsync("#000000"); // nero
          await NavigationBar.setButtonStyleAsync("light"); // icone chiare
          await NavigationBar.setBehaviorAsync("inset-swipe"); // spinge i contenuti sopra, niente trasparenza
          await NavigationBar.setVisibilityAsync("visible");
        } catch (e) {
          console.warn("NavigationBar config error:", e);
        }
      })();
    }
  }, []);

  // Recupera userId da SecureStore
  useEffect(() => {
    (async () => {
      try {
        const storedId = await SecureStore.getItemAsync("userId");
        setUserId(storedId);
      } catch (err) {
        console.error("SecureStore error:", err);
      } finally {
        setAuthLoaded(true);
      }
    })();
  }, []);

  // Chiudi splash quando pronto
  useEffect(() => {
    if (fontsLoaded && authLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, authLoaded]);

  if (!fontsLoaded || !authLoaded) return null;

  return (
    <AuthContext.Provider value={{ userId, setUserId }}>
      <SafeAreaProvider>
        {/* Status bar: iOS usa solo style, bg funziona su Android */}
        <StatusBar
          style="light"
          backgroundColor="#000000"
          translucent={false}
        />

        <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
          {/* Vernicia il notch su iOS di nero */}
          <IOSStatusBarBackdrop />

          <AppNavigator />

          {/* Vernicia l'area gesture sotto su Android di nero */}
          <AndroidNavBarBackdrop />
        </View>
      </SafeAreaProvider>
    </AuthContext.Provider>
  );
}
