import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const GradientButtonRed = ({ title, onPress }) => (
  <Pressable onPress={onPress} style={styles.buttonWrapper}>
    {({ pressed }) =>
      pressed ? (
        <View style={[styles.button, styles.buttonPressed]}>
          <Text style={styles.text}>{title}</Text>
        </View>
      ) : (
        <LinearGradient
          colors={["#CC4B16", "#EA8D23"]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
          style={styles.button}
        >
          <Text style={styles.text}>{title}</Text>
        </LinearGradient>
      )
    }
  </Pressable>
);

export default GradientButtonRed;

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: "center", // sempre centrato
    borderRadius: 16,
  },

  button: {
    height: 56,
    paddingHorizontal: 28, // larghezza dinamica
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },

  buttonPressed: {
    backgroundColor: "#A23A0F",
  },

  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    fontFamily: "DMSans-Regular",
  },
});
