import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export default StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 28,
    paddingHorizontal: 20,
    minHeight: Math.max(300, Math.round(height * 0.42)),
    paddingBottom: 32,
    backgroundColor: "#F9FAEA",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
    textAlign: "center",
    color: "#1C1C1C",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    color: "rgba(0,0,0,0.7)",
    marginBottom: 16,
  },
  illustration: {
    alignSelf: "center",
    width: Math.min(180, width * 0.65),
    height: Math.min(80, width * 0.35),
    marginTop: 16,
    marginBottom: 12,
  },

  /* BOTTONI */
  buttonsRow: {
    marginTop: 16,
    flexDirection: "row",
    columnGap: 12,
  },
  btn: {
    flex: 1,
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.996 }],
  },
  // ANNULLA (verde chiaro)
  btnCancel: {
    backgroundColor: "#CFF89C",
  },
  btnCancelText: {
    color: "#0B0B0B",
  },

  btnText: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  confirmGradientBtn: {
    flex: 1,
    height: 54,
    borderRadius: 18,
  },
});
