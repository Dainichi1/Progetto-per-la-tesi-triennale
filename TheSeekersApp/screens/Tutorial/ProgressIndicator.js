import React from "react";
import { View, StyleSheet } from "react-native";

const ProgressIndicator = ({ currentIndex, total = 5 }) => {
  return (
    <View style={styles.container}>
      {[...Array(total)].map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            currentIndex === index ? styles.activeDot : styles.inactiveDot,
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
    marginTop: 10,
  },
  dot: {
    width: 36,
    height: 2,
    borderRadius: 2,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: "#1C2129",
  },
  inactiveDot: {
    backgroundColor: "#D3D6DB",
  },
});

export default ProgressIndicator;
