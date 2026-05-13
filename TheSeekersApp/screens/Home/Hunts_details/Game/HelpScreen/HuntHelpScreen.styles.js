import { StyleSheet } from "react-native";

const SUCCESS_GREEN = "#9BEA53"; // verde del box aiuto e del bottone "Torna all'enigma"

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  bg: { flex: 1, backgroundColor: "#FFFFFF" },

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
  headerIconImg: { width: 35, height: 35 },

  /* ===== Contenuto ===== */
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 60 },

  // Riga orizzontale icona + testi
  helpRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  helpIcon: {
    width: 64,
    height: 64,
    marginRight: 12,
  },
  helpTexts: { flex: 1 },
  helpTitle: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 16,
    lineHeight: 22,
    color: "#0A0A0A",
    marginBottom: 4,
  },
  helpSubtitle: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 18,
    color: "#3A3A3A",
  },

  /* ===== Riga "1 Credito = 1 Aiuto." + immagine a destra ===== */
  exchangeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  exchangeText: {
    flex: 1,
    fontFamily: "DMSans-SemiBold",
    fontSize: 14,
    lineHeight: 20,
    color: "#0A0A0A",
    marginRight: 12,
  },
  exchangeCard: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#F7F8FA",
    borderWidth: 1,
    borderColor: "#ECEFF3",
  },
  exchangeImg: { width: 120, height: 44 },

  /* ===== Sezione immagine help ===== */
  helpSection: {
    marginTop: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  helpImg: {
    alignSelf: "stretch",
    width: "100%",
    height: undefined,
    aspectRatio: 500 / 180,
  },

  /* ===== Sezione Crediti (responsive) ===== */
  creditsWrap: {
    paddingHorizontal: 16,
    marginTop: 28,
    marginBottom: 8,
  },
  creditsCardContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsCard: {
    alignSelf: "stretch",
    height: 70, // verrà sovrascritta inline in base alla size delle monete
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  creditsPill: {
    position: "absolute",
    top: -18,
    width: 180,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#7CCF24",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsPillText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 20,
  },
  creditsLeftText: {
    fontFamily: "DMSans-Bold",
    fontSize: 20,
    lineHeight: 22,
    color: "#FFFFFF",
  },
  creditsSlashText: {
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  creditsTotalText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 14,
    lineHeight: 18,
    color: "#FFFFFF",
  },
  coinsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingHorizontal: 24, // deve combaciare con COINS_HPAD
    flex: 1,
  },
  coinImg: {
    // dimensione impostata inline
  },

  /* ===== Stato SBLOCCATO: box verde + bottone ===== */
  successLoaderWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  successBox: {
    marginTop: 28,
    marginHorizontal: 16,
    borderRadius: 26,
    backgroundColor: SUCCESS_GREEN,
    paddingVertical: 18,
    paddingHorizontal: 18,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  successTitle: {
    fontFamily: "DMSans-Bold",
    fontSize: 18,
    lineHeight: 22,
    color: "#0B0B0B",
  },
  successText: {
    marginTop: 8,
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 22,
    color: "#0B0B0B",
  },

  returnBtn: {
    alignSelf: "center",
    marginTop: 28,
    height: 54,
    minWidth: 220,
    paddingHorizontal: 24,
    borderRadius: 20,
    backgroundColor: SUCCESS_GREEN,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  returnBtnPressed: { opacity: 0.96, transform: [{ scale: 0.998 }] },
  returnBtnText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 16,
    lineHeight: 20,
    color: "#0B0B0B",
  },
});

export default styles;
