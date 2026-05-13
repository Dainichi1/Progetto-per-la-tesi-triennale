import React from "react";
import { View, Text } from "react-native";
import styles from "./Header.styles";

export default function Header({ title }) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}
