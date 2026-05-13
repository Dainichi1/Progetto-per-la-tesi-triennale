import { StyleSheet } from "react-native";

export default StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  root: {
    flex: 1,
    position: "relative",
  },
  header: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 30,
    fontFamily: "DMSans-Bold",
    color: "#000",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
  },
  avatarContainer: {
    alignItems: "center",
    marginTop: 0,
    marginBottom: 24,
  },

  avatar: {
    width: 130.95,
    height: 130.95,
    borderRadius: 130.95 / 2,
    backgroundColor: "#FFFFFF",
  },

  avatarFallback: {
    width: 130.95,
    height: 130.95,
    borderRadius: 130.95 / 2,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarInitial: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
  },
  nickname: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    color: "#333",
    marginTop: 8,
  },

  levelBadge: {
    flexDirection: "row",
    width: 100,
    height: 40,
    backgroundColor: "#DAECC2",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 8,
    paddingHorizontal: 8,
  },

  levelText: {
    color: "#000000",
    fontSize: 14,
    fontFamily: "DMSans-Regular",
    marginRight: 6,
  },

  gemImage: {
    width: 18,
    height: 15,
  },
  shareBox: {
    width: 311,
    height: 96,
    backgroundColor: "rgba(100, 145, 43, 0.15)",
    borderRadius: 12,
    alignSelf: "center",
    marginTop: 24,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  shareIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#F4F4F4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },

  shareIcon: {
    width: 28,
    height: 28,
    tintColor: "#64912B",
  },

  shareTextContainer: {
    flex: 1,
  },

  shareTitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#4A7C2F",
    marginBottom: 4,
  },

  shareSubtitle: {
    fontSize: 12,
    fontFamily: "DMSans-Regular",
    color: "#4A7C2F",
    lineHeight: 18,
  },
  boxList: {
    marginTop: 24,
    width: "100%",
    alignItems: "center",
  },

  optionBox: {
    width: 311,
    height: 60,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    marginBottom: 20,

    justifyContent: "center",
  },

  optionContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  optionIconPlaceholder: {
    width: 28,
    height: 28,
    marginRight: 12,
    borderRadius: 6,
    backgroundColor: "transparent",
  },

  optionTitle: {
    fontSize: 14,
    fontFamily: "DMSans-SemiBold",
    color: "#181D27",
  },

  optionSubtitle: {
    fontSize: 12,
    fontFamily: "DMSans-Regular",
    color: "#ABABAB",
    marginTop: 2,
  },
  optionIconPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(100, 145, 43, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  optionIcon: {
    width: 20,
    height: 20,
    tintColor: "#64912B",
  },
  arrowIcon: {
    width: 16,
    height: 16,
    tintColor: "#ABABAB",
    marginLeft: "auto",
  },
});
