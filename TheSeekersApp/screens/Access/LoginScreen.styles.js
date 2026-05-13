import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    justifyContent: "flex-start",
    paddingTop: 80,
  },
  header: {
    alignItems: "center",
    gap: 8,
    marginBottom: 32,
  },
  title: {
    fontSize: 30,
    fontFamily: "DMSans-Bold",
    color: "#83BC39",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "DMSans-Bold",
    color: "#000",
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
  inputContainer: {
    gap: 29,
  },
  input: {
    width: 343,
    height: 64,
    backgroundColor: "#F1F4FF",
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingLeft: 20,
    fontFamily: "Poppins-Regular",
    fontSize: 16,
    color: "#000",
    textAlignVertical: "center",
    paddingTop: 15,
    paddingBottom: 15,
    marginBottom: 20,
  },
  inputFocused: {
    borderColor: "#83BC39",
  },
  textPswFgt: {
    fontFamily: "Poppins-Regular",
    textAlign: "right",
    color: "#83BC39",
    fontWeight: "semibold",
    fontSize: 14,
    alignSelf: "flex-end",
    paddingRight: 5,
  },
  button: {
    marginTop: -10,
  },

  /*
    socialContainer: {
      marginTop: 5,
      alignItems: "center",
    },
    socialText: {
      fontFamily: "Poppins-Regular",
      fontSize: 14,
      color: "#83BC39",
      marginBottom: 10,
      fontWeight: "semibold",
    },
    socialIconsRow: {
      flexDirection: "row",
      gap: 20,
    },
    socialIcon: {
      width: 60,
      height: 44,
      backgroundColor: "#ECECEC",
      borderRadius: 10,
      justifyContent: "center",
      alignItems: "center",
    },
    */
  forgotContainer: {
    width: 343,
    alignItems: "flex-end",
  },
  passwordContainer: {
    position: "relative",
    width: 343,
    height: 64,
    justifyContent: "center",
  },
  eyeIcon: {
    position: "absolute",
    right: 20,
    top: "30%",
    transform: [{ translateY: -12.5 }],
    zIndex: 999,
    elevation: 5,
  },
  eyeImage: {
    width: 31,
    height: 25,
    tintColor: "#83BC39",
  },
  loginButton: {
    width: 343,
    height: 64,
    alignSelf: "center",
  },
});
