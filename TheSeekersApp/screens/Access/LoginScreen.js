import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  Linking,
  Alert,
} from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import GradientButton from "../../components/GradientButtonAccess";
import FlatButtonAccess from "../../components/FlatButtonAccess";
import FormErrors from "../../components/FormErrors";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../App";
import { loginUser } from "../../services/loginUser";
import * as SecureStore from "expo-secure-store";
import styles from "./LoginScreen.styles";

/* ====== FUNZIONI DI RESET ====== */
import AsyncStorage from "@react-native-async-storage/async-storage";

const removeKeysByPrefix = async (prefixes = []) => {
  try {
    const all = await AsyncStorage.getAllKeys();
    const toRemove = all.filter((k) => prefixes.some((p) => k.startsWith(p)));
    if (toRemove.length) await AsyncStorage.multiRemove(toRemove);
    return toRemove.length; // numero chiavi rimosse
  } catch {
    return 0;
  }
};

// Azzeramento locale — versione completa (inclusi indizi comprati + resume)
const resetLocalAppData = async () => {
  const ALL_PREFIXES = [
    "step_completed:", // progressi enigmi
    "hints_used:", // aiuti usati (contatore partita)
    "errors_used:", // errori (contatore partita)
    "drop_claimed:", // drop claimati (menu/slider)
    "inventory_collected:", // inventario per caccia
    "help_unlocked:", // indizi comprati per-enigma
    // nuovi prefissi per la ripresa partita
    "th_game_id:", // gameId salvato per resume server-side
    "th_last_pos:", // ultima posizione locale (trialIndex/enigmaIndex)
  ];

  let removedCount = 0;
  try {
    removedCount = await removeKeysByPrefix(ALL_PREFIXES);
  } catch {
    removedCount = 0;
  }

  // opzionale: pulizie SecureStore
  try {
    await SecureStore.deleteItemAsync("lastUsedEmail");
  } catch {}

  return removedCount;
};

/* ================================ */

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Inserisci un'email valida")
    .required("L'email è obbligatoria"),
  password: Yup.string().required("La password è obbligatoria"),
});

const LoginScreen = () => {
  const navigation = useNavigation();
  const { setUserId } = useAuth();

  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [isPswFocused, setIsPswFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [initialEmail, setInitialEmail] = useState("");

  const handleLogin = async ({ email, password }) => {
    console.log("Tentativo login con:", { email, password });

    try {
      const { success, userId, message } = await loginUser({ email, password });

      if (success) {
        await SecureStore.setItemAsync("lastUsedEmail", email);
        setUserId(userId);
        navigation.replace("FirstLogin");
      } else {
        setLoginError(message);
        setTimeout(() => setLoginError(""), 3000);
      }
    } catch {
      setLoginError("Errore di connessione");
      setTimeout(() => setLoginError(""), 3000);
    }
  };

  // handler centralizzato per il reset locale (usato da entrambi i mini-bottoni)
  const handleLocalReset = async () => {
    const ok = await new Promise((resolve) => {
      Alert.alert(
        "Reset locale",
        "Azzerare progressi, aiuti, errori, dati di ripresa partita e altri dati salvati in locale?",
        [
          { text: "Annulla", style: "cancel", onPress: () => resolve(false) },
          { text: "Reset", style: "destructive", onPress: () => resolve(true) },
        ],
        { cancelable: true },
      );
    });
    if (!ok) return;

    const removed = await resetLocalAppData();

    // pulizia UI locale
    setLoginError("");
    setInitialEmail("");

    alert(
      `✅ Dati locali azzerati (${removed} chiavi). ` +
        "La ripresa della partita è stata cancellata. Puoi ricominciare la caccia.",
    );
  };

  /* PRECOMPILA EMAIL SALVATA */
  useEffect(() => {
    (async () => {
      const savedEmail = await SecureStore.getItemAsync("lastUsedEmail");
      if (savedEmail) setInitialEmail(savedEmail);
    })();
  }, []);

  /* UI */
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Accedi</Text>
        <Text style={styles.subtitle}>Bentornato, ci sei mancato!</Text>
      </View>

      <Formik
        enableReinitialize
        initialValues={{ email: initialEmail, password: "" }}
        validationSchema={validationSchema}
        onSubmit={handleLogin}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
        }) => (
          <View style={styles.formContainer}>
            <View style={styles.formGroup}>
              {/* EMAIL */}
              <View style={styles.inputContainer}>
                <TextInput
                  placeholder="Email"
                  placeholderTextColor="#626262"
                  style={[styles.input, isEmailFocused && styles.inputFocused]}
                  onFocus={() => setIsEmailFocused(true)}
                  onBlur={() => {
                    setIsEmailFocused(false);
                    handleBlur("email");
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={values.email}
                  onChangeText={handleChange("email")}
                />
                {touched.email && errors.email && (
                  <FormErrors
                    errors={[errors.email]}
                    style={{ marginTop: -35, marginBottom: 20 }}
                  />
                )}

                {/* PASSWORD + ICONA OCCHIO */}
                <View style={styles.passwordContainer}>
                  <TextInput
                    placeholder="Password"
                    placeholderTextColor="#626262"
                    style={[
                      styles.input,
                      isPswFocused && styles.inputFocused,
                      { paddingRight: 50 },
                    ]}
                    onFocus={() => setIsPswFocused(true)}
                    onBlur={() => {
                      setIsPswFocused(false);
                      handleBlur("password");
                    }}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    value={values.password}
                    onChangeText={handleChange("password")}
                  />
                  <Pressable
                    style={styles.eyeIcon}
                    onPress={() => setShowPassword((prev) => !prev)}
                  >
                    <Image
                      source={
                        showPassword
                          ? require("../../assets/images/eye-open.png")
                          : require("../../assets/images/eye-close.png")
                      }
                      style={styles.eyeImage}
                    />
                  </Pressable>
                </View>
                {touched.password && errors.password && (
                  <FormErrors
                    errors={[errors.password]}
                    style={{ marginTop: -25, marginBottom: 20 }}
                  />
                )}
              </View>

              {/* LINK PASSWORD DIMENTICATA + RESET LOCALE PICCOLO */}
              <View
                style={{
                  width: 343,
                  alignSelf: "center",
                  alignItems: "flex-end",
                }}
              >
                <Pressable
                  onPress={() =>
                    Linking.openURL(
                      "https://hub.theseekers.it/Identity/Account/ForgotPassword",
                    )
                  }
                  style={{ marginBottom: 6 }}
                >
                  <Text style={styles.textPswFgt}>Password dimenticata?</Text>
                </Pressable>

                {/* ← Mini bottone reset, sempre visibile e vicino al link */}
                <Pressable onPress={handleLocalReset} hitSlop={10}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      textDecorationLine: "underline",
                    }}
                  ></Text>
                </Pressable>
              </View>

              {/* ERRORE GENERICO */}
              <FormErrors
                errors={loginError ? [loginError] : []}
                style={{ marginBottom: 15 }}
              />

              {/* BUTTONS */}
              <View style={styles.button}>
                <GradientButton
                  title="Accedi"
                  onPress={handleSubmit}
                  style={styles.loginButton}
                />
              </View>

              <FlatButtonAccess
                title="Crea nuovo account"
                onPress={() => navigation.navigate("RegistrationScreen")}
                style={{ marginLeft: 2 }}
              />

              {/* DEBUG BUTTON per Successfull */}
              <Pressable
                onPress={() => navigation.navigate("Successfull")}
                style={{ marginTop: 20 }}
              >
                <Text style={{ color: "red", textAlign: "center" }}></Text>
              </Pressable>

              {/* DEBUG BUTTON per simulare primo login */}
              <Pressable
                onPress={async () => {
                  alert(
                    "✅ Primo login resettato, al prossimo accesso vedrai la schermata FirstLogin!",
                  );
                }}
                style={{ marginTop: 10 }}
              >
                <Text style={{ color: "blue", textAlign: "center" }}></Text>
              </Pressable>

              {/* === MINI-BOTTONE RESET LOCALE (piccolino) === */}
              <Pressable
                onPress={handleLocalReset}
                style={{ marginTop: 8, alignSelf: "center", padding: 6 }}
                hitSlop={10}
              >
                <Text style={{ fontSize: 12, color: "#6B7280" }}></Text>
              </Pressable>
              {/* === FINE MINI-BOTTONE === */}
            </View>
          </View>
        )}
      </Formik>
    </SafeAreaView>
  );
};

export default LoginScreen;
