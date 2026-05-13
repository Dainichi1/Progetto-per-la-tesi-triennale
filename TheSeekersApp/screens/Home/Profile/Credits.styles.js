import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* Header */
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 50,
    paddingBottom: 16,
    position: "relative",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#000",
  },
  backArrow: {
    position: "absolute",
    top: 50,
    left: 16,
    zIndex: 10,
  },
  backArrowIcon: {
    width: 24,
    height: 27,
    tintColor: "#000",
  },

  /* Contenuto */
  container: {
    paddingHorizontal: 16,
    alignItems: "center",
    paddingBottom: 50,
    paddingTop: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    marginTop: 20,
    marginBottom: 30,
    color: "#000",
    textAlign: "center",
  },
  ksLogo: {
    width: 120,
    height: 40,
    marginBottom: 5,
  },
  label: {
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    color: "#232323",
    textAlign: "center",
    marginTop: 16,
  },
  value: {
    fontSize: 14,
    fontFamily: "DMSans-SemiBold",
    color: "#000",
    textAlign: "center",
    marginBottom: 10,
  },

  /* Blocco finanziatori */
  financialContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 100, // spazio per il footer
  },
  financialTitle: {
    fontSize: 14,
    fontFamily: "DMSans-Bold",
    color: "#000",
    alignSelf: "flex-start",
    marginTop: 30,
    marginLeft: 16,
    marginBottom: 8,
  },
  // Wrapper per lo SVG/loghi: 371x90 come richiesto
  financialLogoBox: {
    width: 371,
    height: 90,
    alignSelf: "center",
  },
  financialImage: {
    width: 371,
    height: 90,
    marginTop: 12,
    alignSelf: "center",
  },
});
