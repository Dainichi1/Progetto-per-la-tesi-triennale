import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import FormErrors from "./FormErrors";

const CheckboxRow = ({ checked, onPress, label, error, style }) => {
  return (
    <View style={{ width: "100%" }}>
      <Pressable style={[styles.wrapper, style]} onPress={onPress}>
        <View style={[styles.checkboxBox, checked && styles.checkboxChecked]}>
          {checked && <Icon name="check" size={14} color="#fff" />}
        </View>
        <View style={styles.labelWrapper}>
          {typeof label === "string" ? (
            <Text style={styles.checkboxLabel}>{label}</Text>
          ) : (
            label
          )}
        </View>
      </Pressable>
      <FormErrors errors={error ? [error] : []} />
    </View>
  );
};

export default CheckboxRow;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 15,
    width: "100%",

    marginTop: -25,
  },
  checkboxBox: {
    marginTop: 3,
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: "#A6AFBD",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  checkboxChecked: {
    backgroundColor: "#83BC39",
    borderColor: "#83BC39",
  },
  labelWrapper: {
    flex: 1,
    justifyContent: "center",
    marginTop: -5,
  },
  checkboxLabel: {
    fontFamily: "Manrope-Medium",
    fontSize: 14,
    lineHeight: 26,
    color: "#1C2129",
    flexShrink: 1,
  },
});
