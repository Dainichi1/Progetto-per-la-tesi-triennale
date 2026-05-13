import { StyleSheet } from "react-native";

const HEADER_PADDING_TOP = 60;
const HEADER_PADDING_BOTTOM = 20;

export default StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",

    paddingHorizontal: 20,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    zIndex: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: "Manrope-Bold",
    fontSize: 30,
    color: "#000",
    lineHeight: 35,
  },
  icon: {
    width: 44,
    height: 27,
    resizeMode: "contain",
    marginTop: 4,
  },
  subtitle: {
    fontFamily: "DMSans-Regular",
    fontSize: 14,
    color: "#8F92A1",
    marginTop: 6,
  },
  searchButton: {
    width: 69,
    height: 35,
    backgroundColor: "#44611E",
    borderRadius: 17.5,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },
  searchIcon: {
    width: 22,
    height: 22,
    tintColor: "#CBF791",
  },
});
