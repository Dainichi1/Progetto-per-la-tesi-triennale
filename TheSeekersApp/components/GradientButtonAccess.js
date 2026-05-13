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

const GradientButtonAccess = ({
  title,
  onPress,
  style,
  rightIcon,
  textColor,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.buttonWrapper, style]} // width/height arrivano da fuori (es. loginButton)
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {({ pressed }) => {
        const content = (
          <View style={styles.inner}>
            <Text
              style={[styles.text, textColor ? { color: textColor } : null]}
              numberOfLines={1}
              ellipsizeMode="clip"
              allowFontScaling={false}
            >
              {title}
            </Text>
            {rightIcon && (
              <Image
                source={rightIcon}
                style={styles.icon}
                resizeMode="contain"
              />
            )}
          </View>
        );

        return pressed ? (
          <View style={[styles.button, styles.buttonPressed]}>{content}</View>
        ) : (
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

export default GradientButtonAccess;

const styles = StyleSheet.create({
  buttonWrapper: {
    alignSelf: "center",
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

  // QUI LA PARTE IMPORTANTE: RIEMPIE TUTTO IL WRAPPER
  button: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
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
    color: "#FFFFFF",
    fontFamily: "DMSans-Regular",
    textAlign: "center",
  },

  icon: {
    width: 18,
    height: 18,
    marginLeft: 6,
  },
});
