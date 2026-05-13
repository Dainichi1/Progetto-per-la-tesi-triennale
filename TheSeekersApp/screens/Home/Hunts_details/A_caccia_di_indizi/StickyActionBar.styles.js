import { StyleSheet } from "react-native";

export const BG = "#F2F4E8"; // pannello chiaro (match design)
export const CTA = "#A9F24A"; // pulsante verde
export const TEXT_DARK = "#0A0A0A";

export default StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    // bottom calcolato a runtime nel componente
    zIndex: 50,
  },

  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: BG,

    // arrotondata SOLO sopra
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,

    // padding
    paddingHorizontal: 20,
    paddingVertical: 14,

    // bordo come gli altri box (solo top/left/right)
    borderColor: "#E8E8EE",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 0,

    // ombre
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  leftBox: { flexShrink: 1 },

  leftLabel: {
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    color: TEXT_DARK,
    opacity: 0.8,
    marginBottom: 2,
  },

  leftValue: {
    fontSize: 22,
    lineHeight: 26,
    fontFamily: "DMSans-Bold",
    color: TEXT_DARK,
  },

  cta: {
    backgroundColor: CTA,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 26,
    minWidth: 128,
    alignItems: "center",
    justifyContent: "center",
  },

  ctaPressed: { opacity: 0.9 },

  ctaText: {
    fontSize: 18,
    fontFamily: "DMSans-Bold",
    color: TEXT_DARK,
  },
});
