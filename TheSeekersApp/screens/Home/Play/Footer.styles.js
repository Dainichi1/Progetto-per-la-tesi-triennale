// Footer.styles.js
import { StyleSheet } from "react-native";

// === SORGENTE UNICA ===
export const FOOTER_BASE_H = 42; // altezza minima dell'area tab
export const FOOTER_PAD_T = 6; // padding top della barra
export const FOOTER_PAD_B = 4; // padding bottom della barra
export const FOOTER_BAR_H = FOOTER_BASE_H + FOOTER_PAD_T + FOOTER_PAD_B; // = BAR_H

export default StyleSheet.create({
  footerContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0, // ❗ niente bleed / offset negativi
    zIndex: 20,
    backgroundColor: "transparent",
    // ombre applicate al contenitore (rimane visibile anche con safe-area)
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
    // height e paddingBottom vengono passati dal componente
  },

  // barra visiva bianca (la sua height viene forzata dal componente a FOOTER_BAR_H)
  footerBar: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.08)",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    paddingTop: FOOTER_PAD_T,
    paddingBottom: FOOTER_PAD_B,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: FOOTER_BASE_H,
  },

  iconWrapper: {
    height: 32,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: 2,
  },

  footerIcon: {
    width: 24,
    height: 24,
    tintColor: "#8F92A1",
    resizeMode: "contain",
  },
  footerIconActive: {
    width: 24,
    height: 24,
    tintColor: "#000",
    resizeMode: "contain",
  },
  footerIconPlayInactive: {
    width: 30,
    height: 30,
    tintColor: "#8F92A1",
    resizeMode: "contain",
  },
  footerIconPlaySelected: {
    width: 30,
    height: 30,
    tintColor: "#000",
    resizeMode: "contain",
  },

  footerLabel: {
    fontSize: 12,
    fontFamily: "DMSans-Regular",
    color: "#8F92A1",
    marginTop: -2,
    textAlign: "center",
  },
  footerLabelActive: {
    color: "#000",
    fontFamily: "DMSans-Medium",
  },
});
