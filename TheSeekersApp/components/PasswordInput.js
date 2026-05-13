import React from "react";
import { View, TouchableOpacity, Image, StyleSheet } from "react-native";
import AppInput from "./AppInput";

const PasswordInput = ({
  placeholder,
  value,
  onChangeText,
  showPassword,
  setShowPassword,
  error,
  onFocus,
  onBlur,
  isFocused,
}) => {
  return (
    <View style={{ position: "relative" }}>
      <AppInput
        placeholder={placeholder}
        disableFloatingLabel={true}
        secureTextEntry={!showPassword}
        value={value}
        onChangeText={onChangeText}
        error={error}
        onFocus={onFocus}
        onBlur={onBlur}
        isFocused={isFocused}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TouchableOpacity
        style={styles.eyeIcon}
        onPress={() => setShowPassword((prev) => !prev)}
        activeOpacity={0.7}
      >
        <Image
          source={
            showPassword
              ? require("../assets/images/eye-open.png") // password visibile
              : require("../assets/images/eye-close.png") // password nascosta
          }
          style={styles.eyeImage}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  eyeIcon: {
    position: "absolute",
    right: 15,
    top: "50%",
    transform: [{ translateY: -20 }],
    zIndex: 10,
  },
  eyeImage: {
    width: 31,
    height: 25,
    tintColor: "#83BC39",
  },
});

export default PasswordInput;
