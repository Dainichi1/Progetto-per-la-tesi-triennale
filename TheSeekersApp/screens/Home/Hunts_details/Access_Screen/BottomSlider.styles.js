import { StyleSheet } from "react-native";

const GREEN_DARK = "#1E2E14";
const GREEN_LIGHT = "#A9F24A";
const GREEN_VERY_LIGHT = "#EEFAD8";
const GREY_BOX = "#E9EAEC"; // grigio dei box

export default StyleSheet.create({
  wrapper: { position: "absolute", left: 0, right: 0, bottom: 0 },

  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
  },
  elevated: { elevation: 12 },

  handleArea: { alignItems: "center", paddingTop: 8, paddingBottom: 12 },
  chevronBtn: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: "#F2F2F2",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    marginBottom: 8,
  },
  titlePill: {
    minHeight: 34,
    minWidth: 180,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: GREEN_DARK,
    alignItems: "center",
    justifyContent: "center",
  },
  titlePillText: {
    color: GREEN_LIGHT,
    fontFamily: "DMSans-SemiBold",
    fontSize: 14,
    lineHeight: 18,
  },

  imageWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  avatar: { width: 140, height: 140 },

  infoBoxWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    paddingHorizontal: 16,
    zIndex: 1,
  },
  infoBox: {
    backgroundColor: GREEN_VERY_LIGHT,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 56,
    alignSelf: "stretch",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  infoBoxText: {
    color: "#000",
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },

  /* === Griglia 2-per-riga di box grigi === */
  grid: {
    paddingHorizontal: 16,
    paddingTop: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridItem: {
    width: "48%", // 2 per riga
    minHeight: 140,
    backgroundColor: GREY_BOX, // grigio
    borderRadius: 24, // angoli arrotondati
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },

  content: { paddingHorizontal: 16, paddingVertical: 16 },
});
