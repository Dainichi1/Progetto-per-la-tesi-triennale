import axios from "axios";
import * as SecureStore from "expo-secure-store";

const axiosInstance = axios.create({
  baseURL: "https://api.theseekers.it",
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken");
  console.log("TOKEN INVIATO:", token);
  console.log("URL:", config.url);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn("Nessun token trovato per questa richiesta");
  }
  return config;
});

export default axiosInstance;
