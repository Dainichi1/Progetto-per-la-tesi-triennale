import axiosInstance from "./axiosInstance";
import * as SecureStore from "expo-secure-store";
import { decodeJWT } from "../utils/decodeJWT"; //

export const loginUser = async ({ email, password }) => {
  try {
    const response = await axiosInstance.post("/api/accounts/login", {
      email,
      password,
    });

    const accessToken = response.data.accessToken;
    const refreshToken = response.data.refreshToken;

    console.log("LOGIN SUCCESS");
    console.log("AccessToken:", accessToken);
    console.log("RefreshToken:", refreshToken);

    const decoded = decodeJWT(accessToken);
    const userId = decoded?.sub;
    console.log("UserId:", userId);

    await SecureStore.setItemAsync("accessToken", accessToken);
    await SecureStore.setItemAsync("refreshToken", refreshToken);
    await SecureStore.setItemAsync("userId", userId);

    return {
      success: true,
      accessToken,
      refreshToken,
      userId,
    };
  } catch (error) {
    console.log("Errore login Axios:", error);
    console.log("error.response?.status:", error.response?.status);
    console.log("error.response?.data:", error.response?.data);

    let errorMsg = "Errore durante il login. Riprova più tardi.";

    const serverMessage = error.response?.data;

    if (
      typeof serverMessage === "string" &&
      (serverMessage.includes("Password errata") ||
        serverMessage.includes("Email non trovata"))
    ) {
      errorMsg = "Email e/o Password errata!";
    } else if (typeof serverMessage === "string") {
      errorMsg = serverMessage;
    } else if (serverMessage?.message) {
      errorMsg = serverMessage.message;
    }

    return {
      success: false,
      message: errorMsg,
    };
  }
};
