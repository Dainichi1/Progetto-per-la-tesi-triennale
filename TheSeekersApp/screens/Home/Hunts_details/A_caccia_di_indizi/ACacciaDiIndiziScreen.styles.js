import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FFFFFF" },
  root: { flex: 1, position: "relative" },

  /* Header compatto */
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12, // meno spazio laterale
    paddingBottom: 4, // meno spazio sotto
  },
  backBtn: {
    marginRight: 6,
    padding: 4, // bottone più piccolo
    borderRadius: 999,
  },
  backArrowIcon: {
    width: 22,
    height: 22,
    tintColor: "#0A0A0A",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    marginRight: 22, // per compensare la larghezza della freccia a sinistra
    fontFamily: "DMSans-SemiBold",
    fontSize: 16, //  più piccolo
    lineHeight: 20,
    color: "#0A0A0A",
    includeFontPadding: false,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8, // leggermente meno
  },

  heroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    marginTop: 8, // meno spazio sopra l'immagine
    marginHorizontal: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8E8EE",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  heroImage: {
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },

  detailTitle: {
    marginTop: 30,
    marginHorizontal: 8,
    fontSize: 18,
    fontFamily: "DMSans-Bold",
    color: "#0A0A0A",
  },

  /* Pillole */
  pillsRow: {
    marginTop: 10,
    marginHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  pillLeft: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 10,
    paddingLeft: 8,
    paddingRight: 14,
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
    marginRight: 8,
  },
  pillRight: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: "#EDEDED",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
    minHeight: 44,
    flexBasis: 0,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
  },
  pillIconImg: {
    width: 20,
    height: 20,
    marginRight: 6,
    flexShrink: 0,
  },
  pillTextLeft: {
    fontSize: 10,
    lineHeight: 20,
    fontFamily: "DMSans-Medium",
    color: "#1C1C1E",
    marginLeft: -5,
  },

  pillTextRight: {
    flex: 1,
    minWidth: 0,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: 0.2,
    fontFamily: "DMSans-SemiBold",
    color: "#0A0A0A",
    includeFontPadding: false,
  },
});
