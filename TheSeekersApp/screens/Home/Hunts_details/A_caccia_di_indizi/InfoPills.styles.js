import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    marginTop: 24,
    marginHorizontal: 8,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // gap: 8,
  },

  pill: {
    // larghezza variabile
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 10,
    // sposta contenuto un po' a sinistra
    paddingLeft: 5,
    paddingRight: 16,
    borderWidth: 1,
    borderColor: "#EDEDED",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    minHeight: 44,

    flexShrink: 1,
    minWidth: 0,
  },

  // Prime due pillole
  pillAuto: {
    maxWidth: "46%",
    marginRight: 8,
  },

  // Terza pillola
  pillRight: {
    marginLeft: "auto",
  },

  longPill: {
    marginTop: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#EDEDED",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
  },

  icon: {
    width: 30,
    height: 30,
    marginRight: 2,
  },

  pillWithText: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },

  pillText: {
    fontSize: 14,
    fontFamily: "DMSans-Medium",
    color: "#1C1C1E",
  },
});
