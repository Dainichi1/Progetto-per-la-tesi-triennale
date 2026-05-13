import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },

  bgWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  container: {
    flex: 1,
    justifyContent: "center", // centro verticalmente il blocco
    alignItems: "stretch", // NON centro orizzontalmente tutto
    paddingHorizontal: 24,
  },

  gem: {
    alignSelf: "center", // centro SOLO l'immagine
  },

  title: {
    fontSize: 24,
    fontFamily: "DMSans-Regular",
    color: "#0A0A0A",
    textAlign: "center",
  },

  // opzionale
  levelLabel: {
    marginTop: 4,
    fontSize: 14,
    fontFamily: "DMSans-SemiBold",
    color: "#6B7280",
    textAlign: "center",
  },

  buttonWrap: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },

  // bottone centrato
  button: {
    alignSelf: "center",
    minWidth: 220,
    maxWidth: 360,
    width: "60%",
  },
});
