import { StyleSheet } from "react-native";

export default StyleSheet.create({
  wrapper: {
    marginTop: 12,
    marginHorizontal: 8,
    flexDirection: "row",
    alignItems: "stretch",
  },

  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8E8EE",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    minHeight: 160,
    justifyContent: "flex-start",
    paddingTop: 12,
  },

  /* --- Box sinistro --- */
  leftCard: {
    alignItems: "center",
    position: "relative",
  },
  leftImage: {
    width: 140,
    height: 140,
    marginTop: 5,
    marginBottom: -2,
  },

  /* --- Testi comuni --- */
  title: {
    fontSize: 12,
    fontFamily: "DMSans-SemiBold",
    color: "#0A0A0A",
    textAlign: "center",
    marginBottom: 6,
  },

  /* --- Pillola sinistra --- */
  pillBadge: {
    position: "absolute",
    bottom: 8,
    alignSelf: "center",
    backgroundColor: "#DAECC2",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  pillText: {
    fontSize: 10,
    fontFamily: "DMSans-SemiBold",
    color: "#0A0A0A",
    textAlign: "center",
  },

  /* --- Box destro con moneta e numero --- */
  rightCard: {
    position: "relative",
    overflow: "hidden",
    paddingTop: 12,
    paddingBottom: 0,
    justifyContent: "flex-start",
  },
  rightCoin: {
    position: "absolute",
    bottom: -30,
    alignSelf: "center",
    width: 140,
    height: 140,
  },

  /* Numero a gradiente sopra la moneta */
  rightNumberWrapper: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  creditNumber: {
    fontFamily: "DMSans-Bold",
    fontSize: 150,
    lineHeight: 150,
    textAlign: "center",
    includeFontPadding: false,
  },
  gradientFill: {
    alignItems: "center",
    justifyContent: "center",
  },
});
