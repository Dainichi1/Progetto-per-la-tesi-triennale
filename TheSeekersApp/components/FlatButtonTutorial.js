import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";

const FlatButtonAccess = ({ title, onPress, style }) => {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
};

export default FlatButtonAccess;

const styles = StyleSheet.create({
  button: {
    paddingVertical: 5,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0A0A0A",
    fontFamily: "Manrope-Bold",
    textAlign: "center",
  },
});
