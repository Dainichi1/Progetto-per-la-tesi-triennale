import React from "react";
import { Pressable, View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const GradientButton = ({ title, onPress }) => {
  return (
    <Pressable onPress={onPress} style={styles.buttonWrapper}>
      {({ pressed }) =>
        pressed ? (
          <View style={[styles.button, styles.buttonPressed]}>
            <Text style={styles.text}>{title}</Text>
          </View>
        ) : (
          <LinearGradient
            colors={["#83BC39", "#AEEE5B"]}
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
};

export default GradientButton;

const styles = StyleSheet.create({
  buttonWrapper: {
    borderRadius: 16,
    alignSelf: "center",
  },

  button: {
    height: 56,
    width: 330,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },
  buttonPressed: {
    backgroundColor: "#5C8C2C",
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    fontFamily: "DMSans-Regular",
  },
});
