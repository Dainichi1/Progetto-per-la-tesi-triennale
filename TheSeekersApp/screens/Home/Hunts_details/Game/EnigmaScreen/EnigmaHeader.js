import React from "react";
import { Pressable, View, Text, Image } from "react-native";
import s from "./EnigmaHeader.styles";

export default function EnigmaHeader({ title, onHelpPress, onMenuPress }) {
  return (
    <View style={s.enigmaTitleRow}>
      <Text style={s.enigmaName} numberOfLines={1} ellipsizeMode="tail">
        {title?.trim()?.length ? title : "—"}
      </Text>

      <Pressable
        onPress={onHelpPress}
        hitSlop={10}
        style={s.headerHelpBtn}
        accessibilityRole="button"
        accessibilityLabel="Aiuto"
      >
        <Image
          source={require("../../../../../assets/icons/puntoEsclamativo.png")}
          style={[s.headerHelpIcon, { tintColor: undefined }]}
          resizeMode="contain"
        />
        <Text style={s.headerHelpText}>Aiuto</Text>
      </Pressable>
    </View>
  );
}
