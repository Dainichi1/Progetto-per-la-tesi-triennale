import { StyleSheet } from "react-native";

const GREEN_LIGHT = "#A9F24A";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  bg: { flex: 1, backgroundColor: "#FFFFFF" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "#FFFFFF",
  },

  /* Header */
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
  headerIconImg: { width: 35, height: 35 },

  /* Primo indizio */
  clueWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 200,
  },
  clueHeading: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 24,
    lineHeight: 30,
    color: "#0A0A0A",
    textAlign: "center",
    marginBottom: 10,
  },
  clueText: {
    fontFamily: "DMSans-Regular",
    fontSize: 18,
    lineHeight: 26,
    color: "#0A0A0A",
    textAlign: "center",
  },

  /* CTA in basso */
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
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryBtnPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  primaryBtnText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-SemiBold",
    fontSize: 17,
    lineHeight: 20,
  },

  /* Stati */
  empty: { fontFamily: "DMSans-Regular", fontSize: 16, color: "#000" },
  error: {
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    color: "red",
    textAlign: "center",
  },
});

export default styles;
