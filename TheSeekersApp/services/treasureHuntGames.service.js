// services/treasureHuntGames.service.js
import axiosInstance from "../services/axiosInstance";

const log = (...a) => console.log("[HISTORY][API]", ...a);

export async function createFreeGame({ userId, treasureHuntId }) {
  const url = "/api/treasure-hunt-games/create-free";
  log("POST", url, { userId, treasureHuntId });
  const { data, status } = await axiosInstance.post(url, null, {
    params: { userId, treasureHuntId },
  });
  log("→ create-free status:", status, "data:", data);
  return data;
}

export async function getPlayerGames(playerId) {
  const url = `/api/treasure-hunt-games/players/${encodeURIComponent(
    playerId
  )}`;
  log("GET", url);
  const { data } = await axiosInstance.get(url);
  log("→ player games:", Array.isArray(data) ? data.length : 0);
  return Array.isArray(data) ? data : [];
}
