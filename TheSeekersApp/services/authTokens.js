import * as SecureStore from "expo-secure-store";
import axiosInstance from "./axiosInstance";
import { decodeJWT } from "../utils/decodeJWT";

export const loginWithRefreshToken = async () => {
  const refreshToken = await SecureStore.getItemAsync("refreshToken");
  if (!refreshToken) {
    return { success: false, message: "Missing refresh token" };
  }

  try {
    const res = await axiosInstance.post("/api/accounts/refresh-token", {
      refreshToken,
    });

    const newAccessToken = res?.data?.accessToken;
    const newRefreshToken = res?.data?.refreshToken;

    await SecureStore.setItemAsync("accessToken", newAccessToken);
    await SecureStore.setItemAsync("refreshToken", newRefreshToken);

    const decoded = decodeJWT(newAccessToken);
    const userId = decoded?.sub;
    await SecureStore.setItemAsync("userId", userId);

    return {
      success: true,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      userId,
    };
  } catch (error) {
    await clearAuthTokens();
    console.log(
      "Errore refresh-token:",
      error?.response?.status,
      error?.response?.data
    );
    return {
      success: false,
      message: "Refresh token non valido o scaduto",
    };
  }
};

export const clearAuthTokens = async () => {
  try {
    await SecureStore.deleteItemAsync("accessToken");
    await SecureStore.deleteItemAsync("refreshToken");
    await SecureStore.deleteItemAsync("userId");
  } catch {}
};
