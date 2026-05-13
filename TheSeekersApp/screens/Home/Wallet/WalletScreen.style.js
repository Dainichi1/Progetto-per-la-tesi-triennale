import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  root: { flex: 1, position: "relative" },

  /* Header */
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 30,
    fontFamily: "DMSans-Bold",
    color: "#000",
  },

  /* Intro */
  introContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginHorizontal: 16,
    padding: 12,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#EAF7D9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconImage: { width: 36, height: 36 },
  introTextBox: { flex: 1 },
  introTitle: {
    fontFamily: "Manrope-ExtraBold",
    fontSize: 14,
    color: "#0A0A0A",
    marginBottom: 2,
  },
  introSubtitle: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 14,
    color: "#1C1C1E",
  },

  /* Card Crediti */
  creditsCard: {
    marginTop: 14,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  creditsTitle: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    color: "#0A0A0A",
    marginBottom: 8,
  },
  creditsContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  circleWrapper: {
    width: "100%",
    maxWidth: 320,
    aspectRatio: 1,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  circleImage: { width: "100%", height: "100%" },
  creditsNumber: {
    position: "absolute",
    fontFamily: "DMSans-Regular",
    fontSize: 166,
    color: "#000",
    includeFontPadding: false,
    textAlign: "center",
    textAlignVertical: "center",
  },

  /* Partner convenzionati */
  partnersSection: {
    marginTop: 26,
    marginHorizontal: 16,
  },
  partnersTitle: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    color: "#2E3A1A",
    marginBottom: 15,
  },
  partnersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  partnerBtn: {
    width: 155,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#EDEDED",
    alignItems: "center",
    justifyContent: "center",
  },
  partnerBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  partnerIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  partnerBtnText: {
    fontFamily: "DMSans-Medium",
    fontSize: 18,
    color: "#44611E",
  },

  /* Cronologia – contenitori */
  historySection: {
    marginTop: 10,
    marginHorizontal: 16,
  },
  historyCard: {
    backgroundColor: "#EDEDED",
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  historyCardText: {
    fontFamily: "DMSans-Bold",
    fontSize: 14,
    color: "#000",
    textAlign: "left",
    marginBottom: 8,
  },

  /* Riga singola */
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
  },

  /* colonna sinistra: thumb + testi */
  historyRowLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 12,
    minWidth: 0,
  },
  historyThumb: {
    width: 41,
    height: 41,
    borderRadius: 8,
    marginRight: 12,
  },
  historyTextCol: {
    flex: 1,
    minWidth: 0,
  },
  historyTitle: {
    fontFamily: "DMSans-Medium",
    fontSize: 16,
    color: "#0A0A0A",
  },
  historyMeta: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    color: "#B8B8B8",
    marginTop: 1,
    lineHeight: 14,
  },

  /* colonna destra: tre contatori verticali */
  historyRowRight: {
    width: 72,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 1,
  },
  statValue: {
    fontFamily: "DMSans-Medium",
    fontSize: 16,
    color: "#000",
    marginRight: 4,
  },
  statIcon: {
    width: 16,
    height: 16,
    marginLeft: 4,
  },

  /* fallback non usato qui */
  creditsIcon: { width: 260, height: 271 },

  /* colonna prezzo a destra negli acquisti */
  priceCol: {
    width: 90,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  priceCurrency: {
    fontFamily: "DMSans-Medium",
    fontSize: 18,
    color: "#000",
    marginRight: 6,
  },
  priceInt: {
    fontFamily: "DMSans-Medium",
    fontSize: 22,
    color: "#000",
  },
  priceDec: {
    fontFamily: "DMSans-Regular",
    fontSize: 18,
    color: "#B8B8B8",
    marginLeft: 2,
  },

  /* Toggle espandi/chiudi: testo sopra, freccia sotto */
  expandToggle: {
    marginTop: 8,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  expandLabel: {
    fontFamily: "DMSans-Medium",
    fontSize: 14,
    color: "#44611E",
    textAlign: "center",
  },
  expandIconSmall: {
    width: 16,
    height: 16,
    tintColor: "#44611E",
    marginTop: 4,
  },
});
