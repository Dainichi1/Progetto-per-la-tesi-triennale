import { StyleSheet } from "react-native";

export default StyleSheet.create({
  /* ===== Container ===== */
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  // layout: contenuto compresso + bottone in basso
  container: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },

  /* ===== Riga top: testo + bottone ===== */
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    lineHeight: 22,
    color: "#0A0A0A",
  },
  subtitle: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 13,
    lineHeight: 18,
    color: "#0A0A0A",
  },
  meta: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
    lineHeight: 16,
    color: "#9CA3AF",
  },
  diaryButton: {
    width: 130,
  },

  /* ===== Blocco superiore (sopra il bottone) ===== */
  topWrap: {
    // niente padding extra: teniamo tutto compatto
  },

  /* ===== Immagine ===== */
  imageWrap: {
    alignItems: "center",
    justifyContent: "center",
  },

  /* ===== Bottone in fondo ===== */
  buttonWrap: {
    alignSelf: "stretch",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  sectionBelowHeader: {},
});
