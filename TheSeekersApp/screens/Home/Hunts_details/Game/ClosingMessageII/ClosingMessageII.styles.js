import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // lo ScrollView occupa tutto lo schermo
  scroll: {
    flex: 1,
  },

  // il contenuto ha padding laterale e può crescere oltre l'altezza -> scroll
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 24,
    // usa un "gap" verticale tra i blocchi
    rowGap: 16, // se non supportato dalla tua RN, sostituisci con margini singoli
  },

  // testo in alto
  closingText: {
    marginTop: 8, // ridotto (il paddingTop viene già da insets)
    fontSize: 20,
    lineHeight: 28,
    fontFamily: "DMSans-Regular",
    color: "#0A0A0A",
    textAlign: "center",
    alignSelf: "stretch",
  },

  // immagine al centro
  heroImage: {
    width: "100%",
    maxWidth: 420,
    height: undefined,
    aspectRatio: 1.2,
    marginTop: 12,
    marginBottom: 12,
  },

  // bottone in basso (centrato, ma scrollabile quando lo spazio non basta)
  buttonWrap: {
    alignSelf: "stretch",
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 0, // il paddingBottom arriva da insets
    alignItems: "center",
  },
});
