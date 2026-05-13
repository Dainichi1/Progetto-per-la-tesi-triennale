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
    fontSize: 20,
    fontFamily: "DMSans-Bold",
    color: "#000",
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
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 120,
  },
  appName: {
    fontSize: 20,
    fontFamily: "DMSans-Medium",
    color: "#000",
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    color: "#232323",
    marginBottom: 16,
  },
  appImage: {
    width: 93,
    height: 58,
    marginVertical: 20,
  },
  companyName: {
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    color: "#232323",
    marginBottom: 20,
  },
  websiteLink: {
    fontSize: 16,
    fontFamily: "DMSans-SemiBold",
    color: "#232323",
  },
});
