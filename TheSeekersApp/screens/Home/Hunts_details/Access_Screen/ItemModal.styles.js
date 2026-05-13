import { StyleSheet } from "react-native";

export default StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  container: {
    width: "100%",
    borderRadius: 24,
    padding: 18,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  closeBtn: {
    position: "absolute",
    right: 10,
    top: 10,
    padding: 8,
  },
  closeTxt: { fontSize: 22 },

  imageBox: {
    width: 220,
    height: 220,
    borderRadius: 32,
    backgroundColor: "#F6F7F9",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 28, // spazio per la pillola che sborda
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    position: "relative",
  },
  image: { width: "78%", height: "78%" },

  pill: {
    position: "absolute",
    bottom: -14,
    alignSelf: "center",
    backgroundColor: "#193B10",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  pillTxt: { color: "#9BEA53", fontWeight: "600" },

  infoCard: {
    alignSelf: "stretch",
    backgroundColor: "#1E2B16",
    padding: 16,
    borderRadius: 18,
    marginTop: 4,
  },
  title: {
    color: "#9BEA53",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  desc: { color: "#F1F5F0", fontSize: 16, lineHeight: 22 },
});
