import { StyleSheet, Dimensions } from "react-native";
const { width, height } = Dimensions.get("window");

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
    marginBottom: 20,
  },
  image: {
    width: width * 0.8,
    height: height * 0.45,
    marginLeft: 0,
  },
  contentContainer: {
    flex: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: {
    alignItems: "center",
    gap: 10,
    marginBottom: 50,
  },
  title: {
    fontSize: 35,
    lineHeight: 35,
    fontFamily: "DMSans-Bold",
    color: "#000",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    color: "#000",
    textAlign: "center",
    marginTop: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
    columnGap: 55,
  },
});
