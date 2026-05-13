import { Buffer } from "buffer";

export function decodeJWT(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const decodedPayload = Buffer.from(base64, "base64").toString("utf8");
    return JSON.parse(decodedPayload);
  } catch (err) {
    console.log("Errore nel decodeJWT:", err);
    return null;
  }
}
