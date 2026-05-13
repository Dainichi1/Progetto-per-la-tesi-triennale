import { StyleSheet, Platform } from "react-native";

const GREEN_LIGHT = "#A9F24A";

export default StyleSheet.create({
  /* ===== Container ===== */
  safe: {
    flex: 1,
    backgroundColor: "transparent",
  },
  bg: {
    flex: 1,
    width: "100%",
    height: "100%",
    justifyContent: "center",
  },
  bgImage: {},
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },

  wrapper: {
    flexGrow: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    justifyContent: "center",
  },

  /* ===== Header ===== */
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
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F3F5",
    marginRight: 12,
  },
  headerIconImg: {
    width: 35,
    height: 35,
  },

  /* ===== Testo ===== */
  paragraph: {
    fontFamily: "DMSans-Regular",
    fontSize: 18,
    lineHeight: 24,
    color: "#000",
    textAlign: "center",
    marginBottom: 160,
  },

  /* ===== CTA in basso ===== */
  bottomCta: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 100,
    alignItems: "center",
  },
  primaryBtn: {
    width: "70%",
    maxWidth: 360,
    height: 52,
    borderRadius: 999,
    backgroundColor: GREEN_LIGHT,
    alignItems: "center",
    justifyContent: "center",
    // ombra leggera
    shadowColor: "#000",
    shadowOpacity: Platform.OS === "ios" ? 0.12 : 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-SemiBold",
    fontSize: 17,
    lineHeight: 20,
  },
});
