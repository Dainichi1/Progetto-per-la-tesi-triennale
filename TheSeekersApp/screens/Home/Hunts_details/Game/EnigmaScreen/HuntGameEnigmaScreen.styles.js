import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  bg: { flex: 1, backgroundColor: "#FFFFFF" },
  contentWrap: { paddingHorizontal: 16, paddingTop: 40, paddingBottom: 48 },

  headerTitleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 22,
  },
  headerTitle: {
    textAlign: "center",
    fontFamily: "DMSans-SemiBold",
    fontSize: 16,
    lineHeight: 20,
    color: "#0A0A0A",
    includeFontPadding: false,
  },

  /* === Binocolo come nel Clue === */
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F3F5",
    marginRight: 12,
  },
  headerIconImg: { width: 35, height: 35 },
});
