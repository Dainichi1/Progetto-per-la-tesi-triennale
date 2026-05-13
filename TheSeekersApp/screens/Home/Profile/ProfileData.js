import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import Footer from "../../Home/Play/Footer";
import styles from "./ProfileData.styles";
import GradientButton from "../../../components/GradientButtonWelcome";
import GradientButtonRed from "../../../components/GradientButtonRed";
import { Linking } from "react-native";
import * as SecureStore from "expo-secure-store";
import { decodeJWT } from "../../../utils/decodeJWT";

export default function ProfileData() {
  const navigation = useNavigation();

  // Stati per i campi
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [profileImage, setProfileImage] = useState(null);

  // Al caricamento, prende i dati dal token
  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync("accessToken");
      if (token) {
        const decoded = decodeJWT(token);
        if (decoded?.name) setName(decoded.name);
        if (decoded?.family_name) setSurname(decoded.family_name);
        if (decoded?.email) setEmail(decoded.email);
        if (decoded?.unique_name) setNickname(decoded.unique_name);
        if (decoded?.birthdate) setBirthDate(decoded.birthdate);
        if (decoded?.avatar) {
          const fullUrl = `https://hub.theseekers.it${decoded.avatar}`;
          setProfileImage(fullUrl);
        }
      }
    })();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <LinearGradient
        colors={["#FFFFFF", "#F5F5F5"]}
        style={styles.gradientBg}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* freccia indietro */}
        <Pressable style={styles.backArrow} onPress={() => navigation.goBack()}>
          <Image
            source={require("../../../assets/icons/leftArrow.png")}
            style={styles.backArrowIcon}
          />
        </Pressable>

        {/* titolo */}
        <Text style={styles.headerTitle}>Dati profilo</Text>

        {/* avatar */}
        <View style={styles.avatarBox}>
          {profileImage ? (
            <Image
              source={{ uri: profileImage }}
              style={styles.avatarFallback}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitial}>F</Text>
            </View>
          )}
        </View>

        {/* form */}

        <View style={styles.form}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            value={name}
            style={styles.input}
            editable={false}
            focusable={false}
            selectTextOnFocus={false}
          />

          <Text style={styles.label}>Cognome</Text>
          <TextInput
            value={surname}
            style={styles.input}
            editable={false}
            focusable={false}
            selectTextOnFocus={false}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            style={styles.input}
            keyboardType="email-address"
            editable={false}
            focusable={false}
            selectTextOnFocus={false}
          />

          <Text style={styles.label}>Nickname</Text>
          <TextInput
            value={nickname}
            style={styles.input}
            editable={false}
            focusable={false}
            selectTextOnFocus={false}
          />

          <Text style={styles.label}>Data di nascita</Text>
          <TextInput
            value={birthDate}
            style={styles.input}
            editable={false}
            focusable={false}
            selectTextOnFocus={false}
          />
        </View>

        {/* Bottone */}
        <View style={{ marginTop: 40 }}>
          <GradientButton
            title="Modifica"
            onPress={() => {
              Linking.openURL(
                "https://hub.theseekers.it/Identity/Account/Manage"
              );
            }}
          />
        </View>
        <View style={{ marginTop: 40 }}>
          <GradientButtonRed
            title="Elimina Account"
            onPress={() => {
              Linking.openURL(
                "https://hub.theseekers.it/Identity/Account/Manage/DeletePersonalData"
              );
            }}
          />
        </View>
      </ScrollView>

      {/* Footer */}
      <Footer
        activeTab="profile"
        setActiveTab={(tab) =>
          navigation.navigate(
            tab === "play"
              ? "Main"
              : tab === "portfolio"
              ? "WalletScreen"
              : "ProfileScreen"
          )
        }
      />
    </SafeAreaView>
  );
}
