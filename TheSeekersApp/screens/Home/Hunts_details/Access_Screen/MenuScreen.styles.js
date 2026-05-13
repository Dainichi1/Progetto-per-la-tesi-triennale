import { StyleSheet } from "react-native";

export default StyleSheet.create({
  /* ===== Container ===== */
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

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

  headerLeftBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  headerLeftImg: {
    width: 20,
    height: 20,
  },
  headerRightBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  headerRightImg: {
    width: 20,
    height: 20,
  },

  /* ===== Riga top: testo + bottone ===== */
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  leftCol: {
    flex: 1,
    paddingRight: 12,
    minWidth: 0,
  },

  /* ===== Testi ===== */
  title: {
    fontFamily: "DMSans-Bold",
    fontSize: 16,
    lineHeight: 28,
    color: "#0A0A0A",
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 14,
    lineHeight: 20,
    color: "#0A0A0A",
    marginBottom: 6,
  },
  meta: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 18,
    color: "#9CA3AF",
  },

  /* ===== Cerchio illustrazione ===== */
  illustrationCenter: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 24,
  },
  illustrationCircle: {
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationImg: {
    width: 200,
    height: 200,
    resizeMode: "contain",
  },

  /* Progress tappe */
  progressWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 16,
    paddingBottom: 8,
  },
  progressCounter: {
    fontFamily: "DMSans-Regular",
    fontSize: 35,
    lineHeight: 44,
    color: "#0A0A0A",
  },
  progressLabel: {
    marginTop: 6,
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 20,
    color: "#0A0A0A",
  },

  /* Pill + Card Crediti */
  creditsWrap: {
    paddingHorizontal: 16,
    marginTop: 50,
    marginBottom: 8,
  },
  creditsCardContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsCard: {
    alignSelf: "stretch",
    height: 70, // ricalcolata dinamicamente inline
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
    backgroundColor: "#A9F24A",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsPillText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 20,
  },

  // riga monete: padding orizzontale usato nel calcolo responsive
  coinsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingHorizontal: 24, // deve combaciare con COINS_HPAD nel componente
    flex: 1,
  },

  // dimensione coin gestita inline → qui volutamente vuoto
  coinImg: {},

  diaryButton: {
    width: 130,
  },
});
