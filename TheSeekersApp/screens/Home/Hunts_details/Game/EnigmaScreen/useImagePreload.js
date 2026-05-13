import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { Image } from "react-native";
import axiosInstance from "../../../../../services/axiosInstance";
import { FALLBACK_FIRST_LOCAL } from "./constants";

/* ===================== URL helpers (allineati a Wallet/BottomSlider/ItemModal) ===================== */
const MEDIA_HOST = "https://hub.theseekers.it";

const API_HOST = (() => {
  try {
    const base = axiosInstance?.defaults?.baseURL || "";
    return base ? new URL(base).origin : MEDIA_HOST;
  } catch {
    return MEDIA_HOST;
  }
})();

// /GamesMedia/... -> hub; altri relativi -> origin di baseURL
const toAbsoluteUri = (p) => {
  if (!p) return null;
  const s = String(p).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith("/GamesMedia/")) return `${MEDIA_HOST}${s}`;
  return `${API_HOST}${s.startsWith("/") ? "" : "/"}${s}`;
};

const httpVariants = (abs) => {
  if (!abs) return [];
  const https = abs.replace(/^http:\/\//i, "https://");
  const http = abs.replace(/^https:\/\//i, "http://");
  // Se l'host è theseekers.it/api.theseekers.it e il path è /GamesMedia, preferisci hub per primo
  try {
    const u = new URL(abs);
    if (
      u.pathname.startsWith("/GamesMedia/") &&
      (u.hostname === "theseekers.it" || u.hostname === "api.theseekers.it")
    ) {
      const hub = `${MEDIA_HOST}${u.pathname}`;
      return Array.from(new Set([hub, https, http]));
    }
  } catch {}
  return Array.from(new Set([https, http]));
};

// fallback extra: costruisci api/root anche dal raw path
const buildApiAndRootVariants = (rawPath) => {
  if (!rawPath || typeof rawPath !== "string") return [];
  if (/^https?:\/\//i.test(rawPath)) return [rawPath];

  const base = (axiosInstance?.defaults?.baseURL || "").replace(/\/+$/, "");
  const root = base.replace("//api.", "//");
  const clean = rawPath.replace(/^\/+/, "");
  const apiUrl = `${base}/${clean}`;
  const rootUrl = `${root}/${clean}`;
  return [apiUrl, rootUrl];
};

// HEAD per filtrare 404
const headExists = async (url) => {
  try {
    const r = await fetch(url, { method: "HEAD" });
    return r.status >= 200 && r.status < 300;
  } catch {
    return false;
  }
};

/* ===================== Hook ===================== */
export default function useImagePreload(currentEnigma, isFirstScreen) {
  // header auth (se presente su axios)
  const authHeader =
    axiosInstance?.defaults?.headers?.common?.Authorization ??
    axiosInstance?.defaults?.headers?.Authorization ??
    undefined;

  // normalizza la backgroundImage e genera candidati come negli altri moduli
  const normalizedAbs = useMemo(() => {
    const raw = currentEnigma?.backgroundImage ?? "";
    if (!raw) return null;

    const abs = toAbsoluteUri(raw);
    const primary = httpVariants(abs).map((u) => encodeURI(u));
    const extra = buildApiAndRootVariants(raw)
      .flatMap((u) => httpVariants(u))
      .map((u) => encodeURI(u));

    return Array.from(new Set([...(primary || []), ...(extra || [])]));
  }, [currentEnigma?.backgroundImage]);

  const [resolvedUri, setResolvedUri] = useState(null);
  const [useFallbackFirst, setUseFallbackFirst] = useState(false);
  const [isImageReady, setIsImageReady] = useState(false);

  const [, bump] = useReducer((x) => x + 1, 0);

  // reset quando cambia l'immagine
  useEffect(() => {
    setResolvedUri(null);
    setUseFallbackFirst(false);
    setIsImageReady(false);
    bump();
  }, [currentEnigma?.backgroundImage]);

  // FIX: se NON c'è immagine
  // - prima schermata → usa fallback locale (mostrato nel preload invisibile della screen)
  // - altrimenti → considera pronto
  useEffect(() => {
    const empty = !normalizedAbs || normalizedAbs.length === 0;
    if (empty) {
      if (isFirstScreen) {
        setUseFallbackFirst(true);
      } else {
        setIsImageReady(true);
      }
    }
  }, [normalizedAbs, isFirstScreen]);

  // HEAD → prefetch sui candidati (solo se esistono candidati)
  useEffect(() => {
    let alive = true;

    (async () => {
      const hasCandidates = normalizedAbs && normalizedAbs.length > 0;
      if (!hasCandidates || resolvedUri) return;

      let chosen = null;

      // 1) HEAD → prefetch
      for (let i = 0; i < normalizedAbs.length; i++) {
        const url = normalizedAbs[i];
        const okHead = await headExists(url);
        if (!okHead) continue;
        try {
          const ok = await Image.prefetch(url);
          if (ok) {
            chosen = url;
            break;
          }
        } catch {}
      }

      // 2) best-effort: solo prefetch
      if (!chosen) {
        for (let i = 0; i < normalizedAbs.length; i++) {
          const url = normalizedAbs[i];
          try {
            const ok = await Image.prefetch(url);
            if (ok) {
              chosen = url;
              break;
            }
          } catch {}
        }
      }

      if (!alive) return;

      if (chosen) {
        setResolvedUri(chosen);
        setIsImageReady(true);
      } else {
        // se fallisce tutto: prima schermata -> fallback; altrimenti -> pronto senza immagine
        if (isFirstScreen) {
          setUseFallbackFirst(true);
        } else {
          setIsImageReady(true);
        }
      }
    })();

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(normalizedAbs)]);

  const handleImageLoad = useCallback(() => {
    console.log("[LOG] Image loaded OK on:", resolvedUri);
    setIsImageReady(true);
  }, [resolvedUri]);

  const handleImageError = useCallback(() => {
    console.log("[LOG] Image error on:", resolvedUri);
    setIsImageReady(true);
  }, [resolvedUri]);

  return {
    authHeader,
    enigmaBgUri: resolvedUri, // URL finale risolto (hub + varianti)
    useFallbackFirst,
    isImageReady,
    setIsImageReady,
    handleImageLoad,
    handleImageError,
    FALLBACK_FIRST_LOCAL,
  };
}
