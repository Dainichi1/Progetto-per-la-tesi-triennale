import axiosInstance from "./axiosInstance";

export const registerUser = async ({
  nome,
  cognome,
  nickname,
  email,
  password,
  dataNascita,
}) => {
  const payload = {
    email,
    password,
    firstName: nome,
    lastName: cognome,
    nickname,
    birthDate: dataNascita,
    privacyConsent: true,
    termsConsent: true,
  };

  console.log("Dati inviati:", payload);

  try {
    const response = await axiosInstance.post("/accounts/register", payload);

    if (response.status === 200 || response.status === 201) {
      return { success: true, data: response.data };
    } else {
      return {
        success: false,
        message: response.data?.message || "Errore durante la registrazione",
      };
    }
  } catch (error) {
    console.log("Errore durante la chiamata Axios:", error);
    if (error.response) {
      console.log("Dettaglio risposta:", error.response.data);
      const errorMessage =
        typeof error.response.data === "string"
          ? error.response.data
          : error.response.data?.message;
      return {
        success: false,
        message: errorMessage || "Errore durante la registrazione",
      };
    } else {
      return { success: false, message: error.message };
    }
  }
};
