import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 80,
    paddingBottom: 50,
  },
  header: {
    gap: 8,
    marginBottom: 32,
  },
  title: {
    fontSize: 30,
    fontFamily: "DMSans-Bold",
    color: "#83BC39",
    textAlign: "center",
  },
  formContainer: {
    width: "100%",
    marginTop: 20,
    gap: 29,
  },
  formGroup: {
    width: "100%",
    alignItems: "center",
    gap: 20,
  },
  button: {
    marginTop: 5,
  },
  textDis: {
    fontFamily: "DMSans-Bold",
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
    marginTop: 5,
  },
  linkText: {
    color: "#83BC39",
  },
  passwordInfoContainer: {
    marginTop: 1,
    marginLeft: 25,
    gap: 4,
  },
  passwordInfoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 4,
  },
  pencil: {
    fontSize: 12,
    lineHeight: 18,
  },
  passwordInfoText: {
    fontFamily: "Manrope-Regular",
    fontSize: 12,
    color: "#818A99",
    lineHeight: 18,
  },
  errorSummary: {
    backgroundColor: "#ffe6e6",
    borderLeftWidth: 4,
    borderLeftColor: "#f44336",
    padding: 10,
    marginHorizontal: 16,
    marginTop: 10,
  },
  errorSummaryText: {
    color: "#f44336",
    fontSize: 14,
    lineHeight: 18,
    fontFamily: "Poppins-Regular",
  },
});
