import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    position: "relative",
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject, // top/left/right/bottom: 0
    width: "100%",
    height: "100%",
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 24,
  },
  bigMessage: {
    fontSize: 22,
    lineHeight: 34,
    fontFamily: "DMSans-Regular",
    color: "#0A0A0A",
    textAlign: "center",
  },
  huntTitle: {
    marginTop: 10,
    fontSize: 28,
    lineHeight: 26,
    fontFamily: "DMSans-Bold",
    color: "#0A0A0A",
    textAlign: "center",
  },
  sub: {
    marginTop: 8,
    fontSize: 16,
    fontFamily: "DMSans-Regular",
    color: "#444",
    textAlign: "center",
  },
  treasureLead: {
    marginTop: 60,
    fontSize: 22,
    lineHeight: 28,
    fontFamily: "DMSans-Regular",
    color: "#0A0A0A",
    textAlign: "center",
  },

  treasureText: {
    marginTop: 16,
    fontSize: 20,
    lineHeight: 30,
    fontFamily: "DMSans-Italic",
    color: "#0A0A0A",
    textAlign: "center",
  },

  buttonWrap: {
    alignSelf: "stretch",
    paddingHorizontal: 12,
    marginTop: "auto",
    marginBottom: 24,
    alignItems: "center", // centra il GradientButton
  },
});
