import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

export default StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  gradientBg: { ...StyleSheet.absoluteFillObject },

  container: {
    paddingBottom: 120,
    alignItems: "center",
  },

  backArrow: {
    position: "absolute",
    top: 80,
    left: 16,
    zIndex: 10,
  },
  backArrowIcon: {
    width: 24,
    height: 27,
    tintColor: "#000",
  },

  headerTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#030319",
    marginTop: 60,
    marginBottom: 12,
  },

  avatarBox: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "#F2F2E8",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 12,
  },

  avatarFallback: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    fontSize: 56,
    fontFamily: "DMSans-Bold",
    color: "#4AA94C",
    letterSpacing: 2,
  },

  form: { width: "85%", gap: 25 },

  label: {
    fontFamily: "DMSans-Regular",
    fontSize: 13,
    color: "#232323",
    marginLeft: 4,
    marginBottom: -15,
  },
  input: {
    width: 320,
    height: 60,
    borderRadius: 10,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DFEAF2",
    paddingHorizontal: 14,
    fontFamily: "DMSans-Regular",
    fontSize: 15,
    color: "#718EBF",
  },

  button: {
    width: "85%",
    height: 54,
    borderRadius: 12,
    overflow: "hidden",
    marginTop: 30,
  },
  buttonGradient: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "DMSans-Bold",
  },
});
