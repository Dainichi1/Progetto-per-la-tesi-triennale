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
    paddingVertical: 40,
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  title: {
    fontFamily: "Manrope-Bold",
    fontSize: 24,
    color: "#1C2129",
    paddingBottom: 15,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Manrope-Medium",
    fontSize: 16,
    color: "#1C2129",
    textAlign: "center",
    lineHeight: 22,
  },
  button: {
    marginBottom: 10,
  },
  image: {
    width: 134,
    height: 83,
    marginBottom: 20,
  },
});
