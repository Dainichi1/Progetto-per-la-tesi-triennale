import { StyleSheet } from "react-native";

const GREEN_DARK = "#1E2E14"; // sfondo bottone centrale (Maps)
const GREEN_LIGHT = "#A9F24A"; // verde principale UI (testi/CTA)

export default StyleSheet.create({
  /* ===== Container ===== */
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: 0,
  },

  /* ===== Header ===== */
  headerTitleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 22, // compensa la freccia a sinistra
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

  /* ===== Grafica centrale ===== */
  graphicCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  graphicRaised: {
    transform: [{ translateY: -60 }], // alza cerchio + overlay
  },
  ringsImage: {
    // width/height vengono impostati dinamicamente dal componente
  },
  overlayCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  /* ===== Testo domanda ===== */
  questionText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 18,
    lineHeight: 22,
    color: "#0A0A0A",
    textAlign: "center",
    marginBottom: 14,
  },

  /* ===== CTA centrale (apri Maps) ===== */
  ctaWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GREEN_DARK,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    minHeight: 44,
    alignSelf: "center",
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaIcon: {
    color: "#FFFFFF",
    marginRight: 8,
  },
  ctaText: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: "DMSans-SemiBold",
    color: GREEN_LIGHT,
  },

  /* ===== Bottone fisso in fondo ===== */
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: "transparent",
    alignItems: "center",
  },
  bottomBarRaised: {
    bottom: 80, // alza il blocco bottone dal fondo
  },
  bottomButton: {
    height: 56,
    borderRadius: 999, // pill più rotonda
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GREEN_LIGHT,
    alignSelf: "center", // centra orizzontalmente
    width: "70%", // meno lungo
    maxWidth: 360,
    // ombra leggera
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  bottomPressed: {
    opacity: 0.96,
  },
  bottomButtonText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-SemiBold",
    fontSize: 18,
    lineHeight: 22,
  },
});
