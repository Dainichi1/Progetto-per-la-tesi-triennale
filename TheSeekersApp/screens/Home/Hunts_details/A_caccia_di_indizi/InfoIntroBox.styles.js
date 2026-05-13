import { StyleSheet } from "react-native";

/**
 * Stili allineati agli altri box già presenti + pill CTA verde.
 */
const GREEN_DARK = "#1E2E14"; // sfondo bottone (verde molto scuro)
const GREEN_LIGHT = "#A9F24A"; // testo/icon bottone (verde chiaro)

export default StyleSheet.create({
  card: {
    marginTop: 12,
    marginHorizontal: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8E8EE",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#0A0A0A",
    marginBottom: 6,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: "DMSans-Regular",
    color: "#6B7280", // grigio chiaro come nel mock
    marginBottom: 20, // spazio extra prima del sottotitolo
  },
  subTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#0A0A0A",
  },
  ctaWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GREEN_DARK,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    minHeight: 44,
    alignSelf: "center",
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaIcon: {
    color: "#FFFFFF",
    marginRight: 8,
  },
  ctaText: {
    fontSize: 18,
    lineHeight: 22,
    fontFamily: "DMSans-SemiBold",
    color: GREEN_LIGHT,
  },
});
