import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";

const FlatButton = ({ title, onPress, style }) => {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
};

export default FlatButton;

const styles = StyleSheet.create({
  button: {
    height: 60,
    width: 160,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0A0A0A",
    fontFamily: "DMSans-Bold",
  },
});
