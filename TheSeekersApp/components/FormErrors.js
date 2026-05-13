import React from "react";
import { Text, StyleSheet, View } from "react-native";

const FormErrors = ({ errors = [], style }) => {
  const error = errors?.find(Boolean); // primo errore non vuoto
  return (
    <View style={[styles.container, style]}>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

export default FormErrors;

const styles = StyleSheet.create({
  container: {
    minHeight: 14,
    marginTop: 1,
  },
  errorText: {
    color: "#D32F2F",
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginLeft: 5,
    lineHeight: 14,
  },
});
