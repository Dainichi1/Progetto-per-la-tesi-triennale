import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 80,
  },

  title: {
    fontFamily: "DMSans-Bold",
    fontSize: 24,
    lineHeight: 28,
    color: "#0A0A0A",
    textAlign: "center",
    letterSpacing: 0.2,
    marginTop: 0,
    marginBottom: 10,
  },

  logo: {
    width: 180,
    height: 180,
    marginBottom: 10,
  },

  /* ===== Box Crediti ===== */
  creditsWrap: {
    width: "100%",
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 12,
  },
  creditsCardContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsCard: {
    alignSelf: "stretch",
    height: 70,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    paddingHorizontal: 24, // aiuta il calcolo width disponibile
    justifyContent: "center",
  },
  coinsRow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
  },
  coinImg: {
    // width/height dinamici da inline style
  },

  creditsPill: {
    position: "absolute",
    top: -18,
    width: 180,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#F39C12",
    alignItems: "center",
    justifyContent: "center",
  },
  creditsPillText: {
    color: "#FFFFFF",
    fontFamily: "DMSans-Regular",
    fontSize: 16,
    lineHeight: 20,
  },

  warningBox: {
    alignSelf: "stretch",
    marginTop: 12,
    marginHorizontal: 16,
    borderWidth: 2,
    borderColor: "#F39C12",
    backgroundColor: "#FFF3E0",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  warningText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 12,
    lineHeight: 20,
    color: "#0A0A0A",
    textAlign: "center",
  },
  retryWrap: {
    alignSelf: "stretch",
    paddingHorizontal: 16,
    marginTop: "auto",
    marginBottom: 24,
    alignItems: "center",
  },
});
