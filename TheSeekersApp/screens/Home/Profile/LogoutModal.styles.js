import { StyleSheet } from "react-native";

export default StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    width: 320,
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    color: "#000",
    fontFamily: "DMSans-Regular",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 16,
  },
  cancelButton: {
    width: 130,
    paddingVertical: 10,
    backgroundColor: "#A9DB63",
    borderRadius: 20,
    alignItems: "center",
  },

  confirmButton: {
    width: 130,
    paddingVertical: 10,
    backgroundColor: "#D66628",
    borderRadius: 20,
    alignItems: "center",
  },

  cancelText: {
    color: "white",
    fontFamily: "DMSans-Bold",
    fontSize: 14,
  },
  confirmText: {
    color: "white",
    fontFamily: "DMSans-Bold",
    fontSize: 14,
  },
});
