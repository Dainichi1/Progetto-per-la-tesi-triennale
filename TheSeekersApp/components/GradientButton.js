import React from "react";
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  Platform,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const GradientButton = ({
  title,
  onPress,
  style,
  rightIcon,
  textColor,
  textStyle,
  iconStyle,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.buttonWrapper, style]} // width/height possono essere sovrascritte da "style"
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {({ pressed }) => {
        const content = (
          <View style={styles.inner}>
            <Text
              style={[
                styles.text,
                textColor ? { color: textColor } : null,
                textStyle, // override opzionale
              ]}
              numberOfLines={1}
              ellipsizeMode="clip"
              allowFontScaling={false}
            >
              {title}
            </Text>

            {rightIcon && (
              <Image
                source={rightIcon}
                style={[styles.icon, iconStyle]} // override opzionale
                resizeMode="contain"
              />
            )}
          </View>
        );

        return pressed ? (
          // stato premuto: sfondo uniforme
          <View style={[styles.button, styles.buttonPressed]}>{content}</View>
        ) : (
          // stato normale: gradiente
          <LinearGradient
            colors={["#83BC39", "#AEEE5B"]}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.button}
          >
            {content}
          </LinearGradient>
        );
      }}
    </Pressable>
  );
};

export default GradientButton;

const styles = StyleSheet.create({
  // dimensioni di default, ma sovrascrivibili da "style"
  buttonWrapper: {
    height: 56,
    width: 160,
    borderRadius: 16,
    overflow: Platform.OS === "ios" ? "visible" : "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#83BC39",
        shadowOffset: { width: 2, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
      },
      android: {
        elevation: 5,
      },
    }),
  },

  button: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },

  buttonPressed: {
    backgroundColor: "#5C8C2C",
  },

  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  text: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    fontFamily: "DMSans-Bold",
  },

  icon: {
    width: 18,
    height: 18,
    marginLeft: 6,
  },
});
