// InfoIntroBox.js
import React from "react";
import { View, Text, Pressable, Linking, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import s from "./InfoIntroBox.styles";

export default function InfoIntroBox({
  title = "Introduzione",
  description = null,
  startingLocationName, // testo del bottone (dinamico)
  startingLocationGoogleMapsUrl, // URL da aprire (dinamico)
  ctaLabel = "Divina Commedia", // fallback testo se manca il name
  onPressCta, // opzionale: se passato, riceve l'URL
  style,
  TitleComponent = Text,
  BodyComponent = Text,
  numberOfLines,
  ...rest
}) {
  const label = (startingLocationName ?? ctaLabel) || "";
  const url = startingLocationGoogleMapsUrl || "";

  const handlePress = async () => {
    if (typeof onPressCta === "function") return onPressCta(url);
    if (!url) return;
    try {
      const can = await Linking.canOpenURL(url);
      if (can) await Linking.openURL(url);
      else Alert.alert("Impossibile aprire il link", url);
    } catch (e) {
      Alert.alert("Errore apertura link", url);
    }
  };

  return (
    <View
      accessible
      accessibilityLabel="Sezione Introduzione, box informativo"
      style={[s.card, style]}
      {...rest}
    >
      <TitleComponent accessibilityRole="header" style={s.title}>
        {title}
      </TitleComponent>

      {Boolean(description) && (
        <BodyComponent style={s.body} numberOfLines={numberOfLines}>
          {description}
        </BodyComponent>
      )}

      <TitleComponent style={s.subTitle}>Posizione di partenza</TitleComponent>

      <View style={s.ctaWrapper}>
        <Pressable
          onPress={handlePress}
          android_ripple={{
            color: "rgba(255,255,255,0.08)",
            borderless: false,
          }}
          style={({ pressed }) => [s.ctaButton, pressed && s.ctaPressed]}
          accessibilityRole="button"
          accessibilityLabel={`Apri posizione: ${label}`}
          accessibilityHint="Si apre in Google Maps"
        >
          <Ionicons
            name="location-outline"
            size={20}
            color="#FFFFFF"
            style={s.ctaIcon}
          />
          <Text style={s.ctaText}>{label}</Text>
        </Pressable>
      </View>
    </View>
  );
}
