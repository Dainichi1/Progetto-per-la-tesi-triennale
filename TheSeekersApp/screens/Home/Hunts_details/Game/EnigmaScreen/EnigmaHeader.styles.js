import { StyleSheet } from "react-native";
import { GREEN_LIGHT } from "./constants";

export default StyleSheet.create({
  enigmaTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  enigmaName: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 18,
    lineHeight: 28,
    color: "#000",
    textAlign: "left",
    marginBottom: 8,
    flexShrink: 1,
    flexGrow: 1,
    paddingRight: 12,
  },
  headerHelpBtn: {
    paddingHorizontal: 16,
    paddingLeft: 10,
    height: 34,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: GREEN_LIGHT,
    backgroundColor: "rgba(169, 242, 74, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    flexDirection: "row",
    marginTop: -4,
  },
  headerHelpText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 14,
    lineHeight: 18,
    color: "#0A0A0A",
  },
  headerHelpIcon: { width: 18, height: 18, marginRight: 5 },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F3F5",
    marginRight: 4,
  },
  headerIconImg: { width: 35, height: 35 },
});
