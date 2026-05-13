import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  // titolo in alto, immagine al centro (area elastica), bottone in basso
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "space-between",
  },

  // ===== Header (coerente con Clue/Error) =====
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

  // ===== Contenuto pagina =====
  title: {
    fontFamily: "DMSans-Bold",
    fontSize: 24,
    lineHeight: 28,
    color: "#0A0A0A",
    textAlign: "center",
    letterSpacing: 0.2,
    marginTop: 30,
    marginBottom: 16,
  },

  imageWrap: {
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    flexGrow: 1,
  },
  image: {
    width: 180,
    height: 180,
  },

  // ===== Drop Item =====
  dropImageWrap: {
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    marginTop: 12,
    marginBottom: 8,
  },
  dropImage: {
    width: 160,
    height: 160,
  },

  buttonWrap: {
    alignSelf: "stretch",
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 24,
    alignItems: "center",
  },
});
