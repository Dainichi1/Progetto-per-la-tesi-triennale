import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../../../../services/axiosInstance";

export default function useTreasureHunt(
  huntId,
  trialIndex = 0,
  enigmaIndex = 0
) {
  const [hunt, setHunt] = useState(null);
  const [isDataReady, setIsDataReady] = useState(false);

  useEffect(() => {
    if (!huntId) return;
    let alive = true;
    (async () => {
      try {
        const url = `/api/treasure-hunts/playable/${encodeURIComponent(
          huntId
        )}`;
        const { data } = await axiosInstance.get(url);
        if (!alive) return;
        setHunt(data);
      } catch (e) {
        console.log("[LOG] fetch error:", e?.message, e);
      }
    })();
    return () => {
      alive = false;
    };
  }, [huntId]);

  const currentTrial = useMemo(
    () => hunt?.treasureTrials?.[trialIndex] ?? null,
    [hunt, trialIndex]
  );

  const currentEnigma = useMemo(
    () => currentTrial?.enigmas?.[enigmaIndex] ?? null,
    [currentTrial, enigmaIndex]
  );

  useEffect(() => {
    setIsDataReady(!!currentEnigma);
  }, [currentEnigma]);

  return { hunt, currentTrial, currentEnigma, isDataReady };
}
