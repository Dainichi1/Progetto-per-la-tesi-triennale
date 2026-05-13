import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  inputStyle,
  onFocus,
  onBlur,
  disableFloatingLabel = false,
  placeholder,
  placeholderTextColor,
  isFocused,
  ...props
}) => {
  const [focused, setFocused] = useState(false);
  const isActive = focused || value?.length > 0;

  return (
    <View style={{ position: "relative", height: 64 }}>
      {!disableFloatingLabel && (
        <Text style={[styles.label, isActive && styles.labelFloating]}>
          {label}
        </Text>
      )}
      <TextInput
        style={[
          styles.inputBase,
          disableFloatingLabel ? styles.inputNormal : styles.inputWithFloating,
          inputStyle,
          isFocused && styles.inputFocused,
        ]}
        value={value}
        placeholder={disableFloatingLabel ? placeholder : ""}
        placeholderTextColor={placeholderTextColor || "#818A99"}
        onFocus={(e) => {
          setFocused(true);
          onFocus && onFocus(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur && onBlur(e);
        }}
        onChangeText={onChangeText}
        autoCapitalize={props.autoCapitalize ?? "sentences"}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    position: "absolute",
    left: 16,
    top: 20,
    fontSize: 16,
    color: "#818A99",
    zIndex: 1,
  },
  labelFloating: {
    top: 6,
    fontSize: 12,
    marginLeft: 1,
  },
  inputBase: {
    width: 343,
    height: 64,
    backgroundColor: "#F1F4FF",
    borderRadius: 10,
    paddingHorizontal: 16,
    fontFamily: "Poppins-Regular",
    fontSize: 16,
    color: "#000",
    textAlignVertical: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputFocused: {
    borderColor: "#83BC39",
  },
  inputWithFloating: {
    paddingTop: 24,
    paddingBottom: 8,
  },
  inputNormal: {
    paddingVertical: 0,
  },
});

export default FloatingLabelInput;
