import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 50,
    paddingBottom: 16,
    position: "relative",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#030319",
  },
  backArrow: {
    position: "absolute",
    top: 50,
    left: 16,
    zIndex: 10,
  },
  backArrowIcon: {
    width: 24,
    height: 27,
    tintColor: "#000",
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,

    paddingHorizontal: 8,
  },
  optionText: {
    fontSize: 14,
    fontFamily: "DMSans-SemiBold",
    color: "#555555",
  },
  arrowIcon: {
    width: 7,
    height: 12,
    tintColor: "#ABABAB",
  },
});
