import { StyleSheet, Platform } from "react-native";

const BG = "#B9F264";
const GREEN_LIGHT = "#9BEA53";

export default StyleSheet.create({
  /* ====== Root ====== */
  safe: {
    flex: 1,
    backgroundColor: BG,
  },

  /* ====== Header ====== */
  headerTitle: {
    textAlign: "center",
    fontFamily: "DMSans-SemiBold",
    fontSize: 16,
    lineHeight: 20,
    color: "#0A0A0A",
    includeFontPadding: false,
  },
  headerTitleWrap: { alignItems: "center" },
  headerLeftBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    marginLeft: 8,
  },
  headerLeftPressed: { opacity: 0.9 },
  headerLeftImg: { width: 20, height: 20 },

  /* ====== Immagine + overlay ====== */
  imageBlock: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 12,
    paddingBottom: 24,
    position: "relative",
  },
  image: {
    width: 280,
    height: 220,
  },

  // Box sovrapposto
  overlayBox: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.78)",
    maxWidth: "86%",
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      },
      android: {
        elevation: 0,
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.06)",
      },
    }),
  },
  overlayText: {
    textAlign: "center",
    color: "#0A0A0A",
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 20,
    backgroundColor: "transparent",
  },

  /* ====== Placeholder / fallback ====== */
  contentCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 24,
    paddingTop: 100, // distanza dall’immagine
  },
  placeholderText: {
    textAlign: "center",
    color: "#0A0A0A",
    fontFamily: "DMSans-Regular",
    fontSize: 18,
    lineHeight: 22,
  },

  /* ====== Lista Pillole ====== */
  pillsContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  pillCard: {
    backgroundColor: "#000000",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12, // spazio tra un box e l’altro
    // ombra leggera
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  pillTitle: {
    fontFamily: "DMSans-Bold",
    fontSize: 16,
    lineHeight: 20,
    color: GREEN_LIGHT, // "Tappa n" verde
    marginBottom: 6,
  },
  pillText: {
    fontFamily: "DMSans-Regular",
    fontSize: 14,
    lineHeight: 20,
    color: "#FFFFFF", // testo bianco
  },
});
