import React from "react";
import { View, Image, Text } from "react-native";
import s from "./EnigmaImage.styles";

export default function EnigmaImage({
  useFallbackFirst,
  FALLBACK_FIRST_LOCAL,
  enigmaBgUri,
  authHeader,
  isFirstScreen,
  onLoad,
  onError,
}) {
  return (
    <View style={s.wrap} accessible accessibilityLabel="Immagine enigma">
      {useFallbackFirst ? (
        <Image
          source={FALLBACK_FIRST_LOCAL}
          style={s.img}
          resizeMode="contain"
          onLoad={onLoad}
          accessibilityIgnoresInvertColors
        />
      ) : enigmaBgUri ? (
        <>
          <Image
            source={{
              uri: enigmaBgUri,
              ...(authHeader ? { headers: { Authorization: authHeader } } : {}),
            }}
            style={s.img}
            resizeMode="contain"
            onLoadStart={() =>
              console.log("[LOG] Image load start:", enigmaBgUri)
            }
            onLoad={onLoad}
            onError={onError}
            accessibilityIgnoresInvertColors
          />
        </>
      ) : isFirstScreen ? (
        <Image
          source={FALLBACK_FIRST_LOCAL}
          style={s.img}
          resizeMode="contain"
          onLoad={onLoad}
          accessibilityIgnoresInvertColors
        />
      ) : null}
    </View>
  );
}
