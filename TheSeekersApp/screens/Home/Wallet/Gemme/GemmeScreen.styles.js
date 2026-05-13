import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  gradientBg: { ...StyleSheet.absoluteFillObject },

  /* Header */
  headerWrap: { paddingHorizontal: 16 },
  headerRow: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
  },
  backArrowBtn: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  backArrowIcon: {
    width: 24,
    height: 24,
    tintColor: "#000",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 40,
    lineHeight: 40,
    fontFamily: "DMSans-Bold",
    color: "#030319",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  headerRightSpacer: { width: 56, height: 56 },

  /* ScrollView content */
  container: {
    paddingBottom: 120,
    alignItems: "center",
    paddingTop: 8,
  },

  /* Pillola livello */
  levelPill: {
    paddingHorizontal: 24,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#1C2F14",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 8,
  },
  levelPillText: {
    fontFamily: "DMSans-Bold",
    fontSize: 16,
    color: "#9FE06A",
  },

  /* Immagine livello */
  levelImageWrap: {
    width: "85%",
    alignSelf: "center",
    marginTop: 12,
  },
  levelImage: {
    width: "100%",
    height: undefined,
    aspectRatio: 1,
  },

  /* Griglia icone livelli */
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "center",
    marginTop: 16,
    paddingHorizontal: 16,
  },
  tile: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  tileImg: {
    width: "70%",
    height: "70%",
  },

  /* Blur overlay (expo-blur) + frost */
  blur: {
    ...StyleSheet.absoluteFillObject,
  },
  tileOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.6)", // 0.6–0.7 se vuoi ancora più “ghiaccio”
  },
  tileImgLocked: {
    opacity: 0.5,
  },
});
