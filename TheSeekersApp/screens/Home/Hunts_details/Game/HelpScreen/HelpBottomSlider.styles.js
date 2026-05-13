import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#F9FAEA",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,

    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  /* ===== VISTA CHIUSA ===== */
  leftCol: { flex: 1, minWidth: 0, paddingRight: 12 },
  label: {
    fontSize: 15,
    lineHeight: 20,
    color: "#1C1C1C",
    opacity: 0.85,
    marginBottom: 8,
    fontFamily: "DMSans-Regular",
  },
  creditRow: { flexDirection: "row", alignItems: "center" },
  coin: { width: 20, height: 20, marginRight: 8 },
  creditText: {
    fontSize: 20,
    lineHeight: 24,
    color: "#0B0B0B",
    fontFamily: "DMSans-SemiBold",
  },
  creditNumber: { fontFamily: "DMSans-Bold" },

  unlockBtn: {
    height: 54,
    minWidth: Math.min(170, width * 0.46),
    paddingHorizontal: 22,
    borderRadius: 20,
    backgroundColor: "#9BEA53",
    alignItems: "center",
    justifyContent: "center",
  },
  unlockBtnPressed: { opacity: 0.95, transform: [{ scale: 0.998 }] },
  unlockText: {
    fontSize: 17,
    lineHeight: 22,
    color: "#0B0B0B",
    fontFamily: "DMSans-SemiBold",
    letterSpacing: 0.2,
  },

  /* ===== VISTA CONFERMA (slider “aperto”) ===== */
  confirmWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    rowGap: 14,
  },
  confirmText: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 22,
    color: "#1C1C1C",
    fontFamily: "DMSans-Regular",
  },
  confirmCoin: {
    width: 100,
    height: 100,
  },
  confirmButtonsRow: {
    width: "100%",
    flexDirection: "row",
    columnGap: 12,
    marginTop: 4,
  },
  confirmBtn: {
    flex: 1,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: { opacity: 0.95, transform: [{ scale: 0.998 }] },

  // sinistra: Annulla (verde più chiaro)
  confirmCancel: {
    backgroundColor: "#CFF89C",
  },
  confirmCancelText: {
    color: "#0B0B0B",
  },

  // destra: Sblocca (stesso verde del bottone chiuso)
  confirmUnlock: {
    backgroundColor: "#9BEA53",
  },
  confirmUnlockText: {
    color: "#0B0B0B",
  },
  confirmBtnText: {
    fontSize: 16,
    lineHeight: 20,
    fontFamily: "DMSans-SemiBold",
    letterSpacing: 0.2,
  },
});
