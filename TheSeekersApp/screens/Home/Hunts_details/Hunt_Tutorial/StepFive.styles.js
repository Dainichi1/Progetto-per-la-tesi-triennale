import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 60,
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  title: {
    fontFamily: "DMSans-Bold",
    fontSize: 24,
    color: "#1C2129",
    paddingBottom: 15,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "DMSans-Medium",
    fontSize: 16,
    color: "#1C2129",
    textAlign: "center",
    lineHeight: 21,
    letterSpacing: -0.2,
  },

  button: {
    marginBottom: 23,
  },

  image: {
    width: 343,
    height: 344,
    marginBottom: 10,
    marginTop: -20,
  },
});
