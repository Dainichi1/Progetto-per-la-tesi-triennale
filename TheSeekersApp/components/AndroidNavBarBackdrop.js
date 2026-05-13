// components/AndroidNavBarBackdrop.js
import React from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AndroidNavBarBackdrop() {
  const insets = useSafeAreaInsets();
  if (Platform.OS !== "android") return null;

  // Mostra il backdrop solo se l'OS sta davvero "mangiando" spazio in basso
  const h = insets.bottom;
  if (!h || h <= 0) return null;

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: h,
        backgroundColor: "#000",
      }}
    />
  );
}
