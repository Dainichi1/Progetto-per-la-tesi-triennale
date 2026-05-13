import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // layout: testo in alto, immagine centrale, bottone in basso
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },

  // Header
  headerTitleWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 56,
  },
  headerTitle: {
    textAlign: "center",
    fontFamily: "DMSans-SemiBold",
    fontSize: 11,
    lineHeight: 20,
    color: "#0A0A0A",
    includeFontPadding: false,
  },
  headerRightRow: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  headerForwardIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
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

  // Testo un po' più in alto
  infoText: {
    fontFamily: "DMSans-SemiBold",
    fontSize: 18,
    lineHeight: 26,
    color: "#111111",
    textAlign: "center",
    marginTop: 80,
  },

  // Centro con l'alone verde + overlay
  // Centro con l'alone verde + overlay
  centerWrap: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },
  centerAura: {
    width: 370, // diametro più grande
    height: 370,
  },
  centerOverlay: {
    position: "absolute",
    width: 320,
    height: 320,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 12, // piccolo respiro in alto
  },
  centerBinoculars: {
    width: 170, // solo immagine, nessun bg/border
    height: 170,
    marginBottom: 6,
  },

  // testo DENTRO il cerchio
  progressCounter: {
    fontFamily: "DMSans-Regular",
    fontSize: 32,
    lineHeight: 36,
    color: "#0A0A0A",
    marginTop: 2,
    marginBottom: 2,
  },
  progressLabel: {
    fontFamily: "DMSans-Regular",
    fontSize: 14,
    lineHeight: 18,
    color: "#0A0A0A",
    opacity: 0.9,
  },

  // Bottone
  buttonWrap: {
    alignSelf: "stretch",
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 24,
    alignItems: "center",
  },
});
