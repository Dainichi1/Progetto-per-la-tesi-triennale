// screens/Home/Hunts_details/Game/HuntGame/CodeInputBox.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  Animated,
  Alert,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

// Errori: hook sticky (RAM) + lettura totale corrente
import {
  useGameErrorsCounter,
  getErrorsForGame,
} from "../ErrorScreen/errors.api";

// Aiuti: lettura totale corrente (RAM, no local storage)
import { getHintsForGame } from "../hints.store";

// HTTP
import axiosInstance from "../../../../../services/axiosInstance";

import s from "./CodeInputBox.styles";
import { GAP, FALLBACK_SLOT } from "./constants";

/* ===================== LOG ===================== */
const CLOG = (...a) => console.log("[CODEBOX]", ...a);
const CERR = (...a) => console.log("[CODEBOX][ERR]", ...a);

/* ===================== Utils ===================== */
const normalize = (str) =>
  Array.from(String(str || ""))
    .filter((ch) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch))
    .join("")
    .toUpperCase();

const toNum = (v, d = null) => {
  if (
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim() === "")
  )
    return d;
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

/* ======= layout ======= */
const ROW_HEIGHT = 28;
const ROW_GAP = 8;
const CONTENT_VPAD = 12;
const BUTTON_CLEARANCE = 44;
const BASE_MIN = 120;
const SHIFT_1 = 18;
const SHIFT_2 = 12;
const SHIFT_3PLUS = 8;
const MIN_GAP = 2;
const MIN_SLOT = 12;
const BASE_DASH_FONT = 18;
const BASE_DASH_LINE = 28;
const BASE_LETTER_FONT = 18;
const BASE_LETTER_LINE = 24;
const BASE_LETTER_SHIFT_Y = -10;
const MIN_FONT_SCALE = 0.75;

const fitWord = (lettersCount, maxWidth, baseSlot, baseGap) => {
  if (!lettersCount) return { slotW: baseSlot, gap: baseGap, contentW: 0 };
  if (lettersCount === 1) {
    const slotW = Math.min(baseSlot, Math.max(MIN_SLOT, Math.floor(maxWidth)));
    return { slotW, gap: 0, contentW: slotW };
  }
  let slotW = baseSlot;
  let gap = baseGap;
  const total = (s, g) => lettersCount * s + (lettersCount - 1) * g;

  if (total(slotW, gap) > maxWidth) {
    const maxGap = Math.floor(
      (maxWidth - lettersCount * slotW) / (lettersCount - 1),
    );
    gap = Math.max(MIN_GAP, Math.min(baseGap, maxGap));
  }
  if (total(slotW, gap) > maxWidth) {
    const maxSlot = Math.floor(
      (maxWidth - (lettersCount - 1) * gap) / lettersCount,
    );
    slotW = Math.max(MIN_SLOT, Math.min(baseSlot, maxSlot));
  }
  const contentW = Math.min(maxWidth, total(slotW, gap));
  return { slotW, gap, contentW };
};

/* ===================== API (solo backend) ===================== */
async function apiUpdateErrorsAbsolute({ treasureHuntGameId, totalErrors }) {
  const id = toNum(treasureHuntGameId, NaN);
  const tot = Math.max(0, toNum(totalErrors, 0));
  if (!Number.isFinite(id) || id <= 0) throw new Error("GameId non valido");

  const body = { treasureHuntGameId: id, totalErrors: tot };
  CLOG("API ▶ PATCH update-errors", body);
  const res = await axiosInstance.patch(
    "/api/treasure-hunt-games/update-errors",
    body,
    { validateStatus: () => true },
  );
  CLOG("API ◀ update-errors", res?.status, res?.data ?? null);
  if (!(res?.status >= 200 && res?.status < 300)) {
    throw new Error(`update-errors status ${res?.status}`);
  }
  return (
    toNum(res?.data?.errorsUsed) ??
    toNum(res?.data?.totalErrors) ??
    toNum(res?.data?.errors_count) ??
    tot
  );
}

async function apiUpdateHintUsedAbsolute({
  treasureHuntGameId,
  currentEnigmaId,
  totalHintsUsed,
}) {
  const id = toNum(treasureHuntGameId, NaN);
  const enigmaId = toNum(currentEnigmaId, NaN);
  const total = Math.max(0, toNum(totalHintsUsed, 0));
  if (!Number.isFinite(id) || id <= 0) throw new Error("GameId non valido");
  if (!Number.isFinite(enigmaId) || enigmaId <= 0)
    throw new Error("EnigmaId non valido");

  const body = {
    treasureHuntGameId: id,
    currentEnigmaId: enigmaId,
    currentEnigmaHintUsed: true,
    totalHintsUsed: total,
  };
  CLOG("API ▶ PATCH update-hint-used", body);
  const res = await axiosInstance.patch(
    "/api/treasure-hunt-games/update-hint-used",
    body,
    { validateStatus: () => true },
  );
  CLOG("API ◀ update-hint-used", res?.status, res?.data ?? null);
  if (!(res?.status >= 200 && res?.status < 300))
    throw new Error(`update-hint-used status ${res?.status}`);

  return (
    toNum(res?.data?.totalHintsUsed) ??
    toNum(res?.data?.hintsUsed) ??
    toNum(res?.data?.hints_count) ??
    total
  );
}

async function apiNextEnigma({ treasureHuntGameId, nextEnigmaId }) {
  const id = toNum(treasureHuntGameId, NaN);
  const nextId = toNum(nextEnigmaId, NaN);
  if (!Number.isFinite(id) || id <= 0) throw new Error("GameId non valido");
  if (!Number.isFinite(nextId) || nextId <= 0)
    throw new Error("nextEnigmaId non valido");

  const body = { treasureHuntGameId: id, nextEnigmaId: nextId };
  CLOG("API ▶ PATCH next-enigma", body);
  const res = await axiosInstance.patch(
    "/api/treasure-hunt-games/next-enigma",
    body,
    { validateStatus: () => true },
  );
  CLOG("API ◀ next-enigma", res?.status, res?.data ?? null);
  if (!(res?.status === 200 || res?.status === 204)) {
    throw new Error(`next-enigma status ${res?.status}`);
  }
  return true;
}

// ✅ completa la caccia
async function apiCompleteGame({
  treasureHuntGameId,
  totalHints,
  totalErrors,
}) {
  const id = toNum(treasureHuntGameId, NaN);
  const hints = Math.max(0, toNum(totalHints, 0));
  const errors = Math.max(0, toNum(totalErrors, 0));
  if (!Number.isFinite(id) || id <= 0) throw new Error("GameId non valido");

  const body = {
    treasureHuntGameId: id,
    totalHints: hints,
    totalErrors: errors,
  };
  CLOG("API ▶ PATCH complete", body);

  const res = await axiosInstance.patch(
    "/api/treasure-hunt-games/complete",
    body,
    { validateStatus: () => true },
  );

  CLOG("API ◀ complete", res?.status, res?.data ?? null);
  if (!(res?.status === 200 || res?.status === 204)) {
    throw new Error(`complete status ${res?.status}`);
  }
  return true;
}

// 🔎 GET di verifica post-complete
async function apiFetchStatsAfterComplete(treasureHuntGameId) {
  const id = toNum(treasureHuntGameId, NaN);
  if (!Number.isFinite(id) || id <= 0) return null;

  // 1° tentativo: /detail/:id
  try {
    CLOG("POST-COMPLETE ▶ GET /detail", { id });
    const r1 = await axiosInstance.get(
      `/api/treasure-hunt-games/detail/${id}`,
      { validateStatus: () => true },
    );
    CLOG("POST-COMPLETE ◀ /detail", r1?.status, r1?.data ?? null);
    if (r1?.status >= 200 && r1?.status < 300) return r1?.data ?? null;
  } catch (e) {
    CERR("POST-COMPLETE /detail ❌", e?.message || e);
  }

  // 2° tentativo: /:id (fallback già usato altrove)
  try {
    CLOG("POST-COMPLETE ▶ GET /:id", { id });
    const r2 = await axiosInstance.get(`/api/treasure-hunt-games/${id}`, {
      validateStatus: () => true,
    });
    CLOG("POST-COMPLETE ◀ /:id", r2?.status, r2?.data ?? null);
    if (r2?.status >= 200 && r2?.status < 300) return r2?.data ?? null;
  } catch (e) {
    CERR("POST-COMPLETE /:id ❌", e?.message || e);
  }

  return null;
}

/* ===================== Component ===================== */
export default function CodeInputBox({
  enigmaText,
  instruction,
  answerText,
  onCompleteChange,
  huntId,
  trialIndex,
  enigmaIndex,
  treasureHuntGameId,
  onInputFocus,

  // ✅ necessari per il salvataggio
  currentEnigmaId, // id enigma attuale (quello appena risolto)
  nextEnigmaIdForSave, // id enigma successivo (se presente), altrimenti null
}) {
  const navigation = useNavigation();
  const route = useRoute();

  // Valore iniziale errori passatoci dalla route (dopo l’ultimo ErrorScreen)
  const initialErrorsFromRoute = Number.isFinite(
    Number(route.params?.errorsUsed),
  )
    ? Number(route.params.errorsUsed)
    : 0;

  // Hook errori sticky (RAM) con initial
  const { bump } = useGameErrorsCounter(treasureHuntGameId, {
    initial: initialErrorsFromRoute,
  });

  /* ===== Word layout ===== */
  const words = useMemo(
    () => (answerText ? answerText.split(/\s+/).filter(Boolean) : []),
    [answerText],
  );
  const wordLengths = useMemo(
    () =>
      words.map(
        (w) =>
          Array.from(w).filter((ch) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch)).length,
      ),
    [words],
  );

  useEffect(() => {
    CLOG("BOOT ▶ props snapshot", {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
      currentEnigmaId,
      nextEnigmaIdForSave,
    });
    CLOG("BOOT ▶ answer meta", {
      answerText: answerText ?? null,
      words,
      wordLengths,
      totalLetters: wordLengths.reduce((a, b) => a + b, 0),
    });
  }, [
    huntId,
    trialIndex,
    enigmaIndex,
    treasureHuntGameId,
    currentEnigmaId,
    nextEnigmaIdForSave,
    answerText,
    words,
    wordLengths,
  ]);

  const [inputs, setInputs] = useState(() => wordLengths.map(() => ""));
  const [focusedRow, setFocusedRow] = useState(0);
  const inputRefs = useRef([]);
  if (!Array.isArray(inputRefs.current)) inputRefs.current = [];

  const [rowCount, setRowCount] = useState(1);
  const verticalShift =
    rowCount <= 1 ? SHIFT_1 : rowCount === 2 ? SHIFT_2 : SHIFT_3PLUS;
  const contentH = rowCount * ROW_HEIGHT + (rowCount - 1) * ROW_GAP;
  const dynamicMinHeight = Math.max(
    BASE_MIN,
    CONTENT_VPAD * 2 + contentH + BUTTON_CLEARANCE,
  );

  const [wordsWrapWidth, setWordsWrapWidth] = useState(0);

  // caret blink
  const caretBlink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(caretBlink, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(caretBlink, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [caretBlink]);

  // reset quando cambia la risposta
  useEffect(() => {
    setInputs(wordLengths.map(() => ""));
    const cur = Array.isArray(inputRefs.current) ? inputRefs.current : [];
    inputRefs.current = cur.slice(0, wordLengths.length);
    setFocusedRow(0);
    CLOG("ANSWER RESET ▶ wordLengths changed", { wordLengths });
  }, [wordLengths.length]);

  // clear on focus param
  useFocusEffect(
    React.useCallback(() => {
      let alive = true;
      (async () => {
        if (route.params?.clearAnswerOnFocus) {
          if (!alive) return;
          setInputs(wordLengths.map(() => ""));
          setFocusedRow(0);
          inputRefs.current.forEach((r) => r?.blur?.());
          CLOG("clearAnswerOnFocus ricevuto → reset");
          navigation.setParams({ clearAnswerOnFocus: undefined });
        }
      })();
      return () => {
        alive = false;
      };
    }, [route.params?.clearAnswerOnFocus, navigation, wordLengths.length]),
  );

  const handleChange = (idx, text) => {
    const max = wordLengths[idx] || 0;
    const filtered = Array.from(text)
      .filter((ch) => /[A-Za-zÀ-ÖØ-öø-ÿ0-9]/.test(ch))
      .join("")
      .toUpperCase()
      .slice(0, max);

    setInputs((prev) => {
      const next = [...prev];
      next[idx] = filtered;
      return next;
    });

    CLOG("INPUT ▶ change", {
      idx,
      typed: filtered,
      max,
      lenNow: filtered.length,
      rowComplete: filtered.length >= max,
    });

    if (filtered.length >= max && idx < wordLengths.length - 1) {
      inputRefs.current[idx + 1]?.focus?.();
      setFocusedRow(idx + 1);
      CLOG("FOCUS ▶ move to next row", { nextIdx: idx + 1 });
    }
  };

  const deleteFromPrev = (idx) => {
    if (idx <= 0) return;
    setInputs((prev) => {
      const next = [...prev];
      const prevIdx = idx - 1;
      const prevVal = next[prevIdx] ?? "";
      if (prevVal.length > 0) {
        next[prevIdx] = prevVal.slice(0, -1);
        requestAnimationFrame(() => {
          inputRefs.current[prevIdx]?.focus?.();
          setFocusedRow(prevIdx);
          onInputFocus?.(inputRefs.current?.[prevIdx]);
          CLOG("INPUT ▶ backspace borrow", { from: idx, to: prevIdx });
        });
      } else {
        requestAnimationFrame(() => deleteFromPrev(prevIdx));
      }
      return next;
    });
  };

  const isAnswerComplete = useMemo(
    () =>
      wordLengths.length > 0 &&
      wordLengths.every((len, i) => (inputs[i]?.length || 0) === len),
    [wordLengths, inputs],
  );

  useEffect(() => {
    onCompleteChange?.(isAnswerComplete);
    CLOG("STATE ▶ answer complete?", { isAnswerComplete });
  }, [isAnswerComplete, onCompleteChange]);

  /* ====== Submit ====== */
  const [submitting, setSubmitting] = useState(false);
  const submitLabel = isAnswerComplete
    ? submitting
      ? "Salvo..."
      : "Conferma"
    : "Inserisci Codice";

  const onSubmit = async () => {
    if (!isAnswerComplete || submitting) return;

    const expected = normalize(answerText);
    const typed = normalize(inputs.join(""));
    CLOG("submit ▶", {
      expected,
      typed,
      isAnswerComplete,
      ids: {
        huntId,
        trialIndex,
        enigmaIndex,
        treasureHuntGameId,
        currentEnigmaId,
        nextEnigmaIdForSave,
      },
    });

    // ===== CORRETTO =====
    if (typed === expected) {
      setSubmitting(true);
      try {
        const gameId = toNum(treasureHuntGameId, 0) || 0;
        const curEnigmaId = toNum(currentEnigmaId, 0) || 0;
        const nextId = toNum(nextEnigmaIdForSave, 0) || 0;

        // Totali correnti (RAM): preservo lo 0
        const errorsNow = toNum(getErrorsForGame(gameId), 0) || 0;
        const hintsNow = toNum(getHintsForGame(gameId), 0) || 0;

        CLOG("SALVA ▶ snapshot", {
          gameId,
          curEnigmaId,
          nextId: nextId || null,
          totals: { errorsNow, hintsNow },
          isLastEnigma: !(nextId > 0),
        });

        // 1) Errori assoluti
        try {
          const confirmedErrors = await apiUpdateErrorsAbsolute({
            treasureHuntGameId: gameId,
            totalErrors: errorsNow,
          });
          CLOG("SALVA ◀ update-errors ✓", {
            requested: errorsNow,
            confirmedErrors,
          });
        } catch (e) {
          CERR("update-errors ❌", e?.message || e);
        }

        // 2) Aiuti assoluti (solo se > 0 e ho id enigma corrente)
        try {
          if (hintsNow > 0 && curEnigmaId > 0) {
            const confirmedHints = await apiUpdateHintUsedAbsolute({
              treasureHuntGameId: gameId,
              currentEnigmaId: curEnigmaId,
              totalHintsUsed: hintsNow,
            });
            CLOG("SALVA ◀ update-hint-used ✓", {
              requested: hintsNow,
              confirmedHints,
            });
          } else {
            CLOG(
              "SALVA ▶ skip update-hint-used (hintsNow=0 o enigmaId mancante)",
              { hintsNow, curEnigmaId },
            );
          }
        } catch (e) {
          CERR("update-hint-used ❌", e?.message || e);
        }

        // 3) Avanzamento OPPURE COMPLETAMENTO
        try {
          if (gameId > 0 && nextId > 0) {
            CLOG(
              "SALVA ▶ next-enigma (non è l'ultimo) → registro avanzamento",
              { nextId },
            );
            await apiNextEnigma({
              treasureHuntGameId: gameId,
              nextEnigmaId: nextId,
            });
            CLOG("SALVA ◀ next-enigma ✓ avanzamento registrato");
          } else {
            CLOG("SALVA ▶ complete (ultimo enigma) → chiudo la caccia", {
              totals: { totalHints: hintsNow, totalErrors: errorsNow },
            });
            await apiCompleteGame({
              treasureHuntGameId: gameId,
              totalHints: hintsNow, // swagger: "totalHints"
              totalErrors: errorsNow, // swagger: "totalErrors"
            });
            CLOG("SALVA ◀ complete ✓ caccia flaggata 'completed'");

            // 🔎 Verifica post-complete (facoltativa ma molto utile)
            try {
              const stats = await apiFetchStatsAfterComplete(gameId);
              if (stats) {
                CLOG("POST-COMPLETE ✓ snapshot", {
                  id: stats?.id ?? gameId,
                  gameStatus: stats?.gameStatus ?? stats?.status ?? null,
                  dateComplete:
                    stats?.dateComplete ?? stats?.completedAt ?? null,
                  totalErrors: stats?.totalErrors ?? null,
                  totalHintUsed:
                    stats?.totalHintUsed ?? stats?.totalHintsUsed ?? null,
                });
              } else {
                CERR("POST-COMPLETE ✗ nessuna stats disponibile");
              }
            } catch (e) {
              CERR("POST-COMPLETE fetch ❌", e?.message || e);
            }
          }
        } catch (e) {
          CERR("advance/complete ❌", e?.message || e);
          Alert.alert(
            "Sincronizzazione parziale",
            "Risposta corretta, ma non sono riuscito a registrare l’avanzamento/completamento. Riproverò alla prossima azione.",
          );
        }
      } catch (e) {
        CERR("SALVA ❌ persist progress (blocco generale)", e?.message || e);
        Alert.alert(
          "Salvataggio non completato",
          "La risposta è corretta ma non sono riuscito a sincronizzare tutto col server.",
        );
      } finally {
        setSubmitting(false);
      }

      CLOG("→ NAVIGATE HuntCorrect");
      navigation.navigate("HuntCorrect", {
        huntId,
        trialIndex,
        enigmaIndex,
        treasureHuntGameId,
        enigmaRouteName: route.name,
      });
      return;
    }

    // ===== ERRATO =====
    try {
      CLOG(
        "→ ERRATO, bump errori via API (update-errors assoluto + store sticky)",
      );
      const nextErrors = await bump(); // totale assoluto dopo incremento
      CLOG("bump() → nextErrors (assoluto):", nextErrors);

      navigation.replace("HuntError", {
        huntId,
        trialIndex,
        enigmaIndex,
        treasureHuntGameId,
        enigmaRouteName: route.name,
        errorsUsed: Number.isFinite(nextErrors) ? nextErrors : undefined,
      });
      return;
    } catch (e) {
      CERR("bump() failed:", e?.message || e);
      Alert.alert("Errore", "Non riesco ad aggiornare il contatore errori.");
    }

    navigation.navigate("HuntError", {
      huntId,
      trialIndex,
      enigmaIndex,
      treasureHuntGameId,
      enigmaRouteName: route.name,
    });
  };

  /* ===================== UI ===================== */
  return (
    <>
      <Text
        style={{
          fontFamily: "DMSans-Regular",
          fontSize: 16,
          lineHeight: 28,
          color: "#000",
          textAlign: "left",
          marginBottom: 16,
        }}
      >
        {enigmaText?.trim()?.length ? enigmaText : "—"}
      </Text>

      {!!instruction?.trim()?.length && (
        <View style={s.instructionPillWrap}>
          <View
            style={s.instructionPill}
            accessible
            accessibilityLabel="Istruzione enigma"
          >
            <Text style={s.instructionPillText} numberOfLines={2}>
              {instruction}
            </Text>
          </View>
        </View>
      )}

      <View
        style={[s.blackBox, { minHeight: dynamicMinHeight, flexShrink: 0 }]}
      >
        <View style={s.blackBoxGlow} pointerEvents="none" />

        <View style={[s.blackBoxContent, { paddingVertical: CONTENT_VPAD }]}>
          <View style={s.contentArea}>
            <View
              style={[
                s.wordsWrap,
                { transform: [{ translateY: verticalShift }] },
              ]}
              onLayout={({ nativeEvent }) => {
                const { width, height } = nativeEvent.layout || {};
                if (width) {
                  setWordsWrapWidth(width);
                }
                const h = height || ROW_HEIGHT;
                const rows = Math.max(
                  1,
                  Math.round((h + ROW_GAP) / (ROW_HEIGHT + ROW_GAP)),
                );
                setRowCount(rows);
                CLOG("LAYOUT ▶ wordsWrap", {
                  width,
                  height,
                  rows,
                  wordsWrapWidth: width,
                });
              }}
            >
              {wordLengths.map((len, idx) => {
                if (!len) return null;
                const maxW = wordsWrapWidth > 0 ? wordsWrapWidth - 1 : 9999;
                const {
                  slotW,
                  gap: dynGap,
                  contentW,
                } = fitWord(len, maxW, FALLBACK_SLOT, GAP);

                const rawScale = FALLBACK_SLOT > 0 ? slotW / FALLBACK_SLOT : 1;
                const fontScale = Math.max(
                  MIN_FONT_SCALE,
                  Math.min(1, rawScale),
                );
                const dashFontSize = Math.round(BASE_DASH_FONT * fontScale);
                const dashLineHeight = Math.round(BASE_DASH_LINE * fontScale);
                const letterFontSize = Math.round(BASE_LETTER_FONT * fontScale);
                const letterLineHeight = Math.round(
                  BASE_LETTER_LINE * fontScale,
                );
                const letterShiftY = Math.round(
                  BASE_LETTER_SHIFT_Y * fontScale,
                );

                const typed = inputs[idx]?.length ?? 0;
                const caretInside = Math.max(
                  0,
                  typed * slotW + Math.max(0, typed - 1) * dynGap,
                );
                const caretHeight = dashLineHeight;
                const caretShiftY = Math.round(-6 * fontScale);

                return (
                  <Pressable
                    key={`word-${idx}`}
                    onPress={() => {
                      inputRefs.current[idx]?.focus?.();
                      setFocusedRow(idx);
                      CLOG("FOCUS ▶ row", { idx });
                    }}
                    style={s.wordBox}
                    accessibilityRole="button"
                    accessibilityLabel={`Parola ${idx + 1} inserimento`}
                  >
                    <View style={[s.slotWrap, { width: contentW }]}>
                      <View style={s.slotRow}>
                        {Array.from({ length: len }).map((_, i) => (
                          <Text
                            key={i}
                            style={[
                              s.dashChar,
                              {
                                width: slotW,
                                marginRight: i < len - 1 ? dynGap : 0,
                                fontSize: dashFontSize,
                                lineHeight: dashLineHeight,
                              },
                            ]}
                          >
                            –
                          </Text>
                        ))}
                      </View>

                      <View style={s.slotRowOverlay}>
                        {Array.from({ length: len }).map((_, i) => (
                          <Text
                            key={i}
                            style={[
                              s.letterChar,
                              {
                                width: slotW,
                                marginRight: i < len - 1 ? dynGap : 0,
                                fontSize: letterFontSize,
                                lineHeight: letterLineHeight,
                                transform: [{ translateY: letterShiftY }],
                              },
                            ]}
                          >
                            {inputs[idx]?.[i]
                              ? inputs[idx][i].toUpperCase()
                              : ""}
                          </Text>
                        ))}
                      </View>

                      {focusedRow === idx && (
                        <Animated.View
                          pointerEvents="none"
                          style={[
                            s.caret,
                            {
                              left: caretInside,
                              height: caretHeight,
                              transform: [{ translateY: caretShiftY }],
                              opacity: caretBlink,
                            },
                          ]}
                        />
                      )}

                      <TextInput
                        ref={(el) => {
                          if (!Array.isArray(inputRefs.current))
                            inputRefs.current = [];
                          inputRefs.current[idx] = el;
                        }}
                        value={inputs[idx] ?? ""}
                        onChangeText={(t) => handleChange(idx, t)}
                        maxLength={len}
                        numberOfLines={1}
                        autoFocus={false}
                        style={[
                          s.hiddenInput,
                          { width: contentW, paddingLeft: caretInside },
                        ]}
                        caretColor="transparent"
                        selectionColor="transparent"
                        autoCapitalize="characters"
                        autoCorrect={false}
                        spellCheck={false}
                        underlineColorAndroid="transparent"
                        importantForAutofill="no"
                        autoComplete="off"
                        contextMenuHidden
                        showSoftInputOnFocus
                        allowFontScaling={false}
                        keyboardType="default"
                        returnKeyType="next"
                        placeholder=""
                        placeholderTextColor="transparent"
                        onFocus={() => {
                          setFocusedRow(idx);
                          const ref = inputRefs.current?.[idx];
                          onInputFocus?.(ref);
                          CLOG("SCROLL ▶ focus input → scrollToFocusedInput");
                        }}
                        onSelectionChange={({ nativeEvent }) => {
                          const end = inputs[idx]?.length ?? 0;
                          if (
                            nativeEvent.selection.start !== end ||
                            nativeEvent.selection.end !== end
                          ) {
                            inputRefs.current[idx]?.setNativeProps?.({
                              selection: { start: end, end },
                            });
                          }
                        }}
                        onKeyPress={({ nativeEvent }) => {
                          if (nativeEvent.key === "Backspace") {
                            const cur = inputs[idx] ?? "";
                            if (cur.length === 0) deleteFromPrev(idx);
                          }
                        }}
                        blurOnSubmit={false}
                        onSubmitEditing={() => {
                          if (idx < wordLengths.length - 1) {
                            inputRefs.current[idx + 1]?.focus?.();
                            setFocusedRow(idx + 1);
                            onInputFocus?.(inputRefs.current?.[idx + 1]);
                            CLOG("FOCUS ▶ submit → next row", {
                              from: idx,
                              to: idx + 1,
                            });
                          }
                        }}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <Pressable
          disabled={!isAnswerComplete || submitting}
          onPress={onSubmit}
          accessibilityRole="button"
          accessibilityLabel={submitLabel}
          style={({ pressed }) => [
            s.submitBtn,
            !isAnswerComplete || submitting
              ? s.submitBtnDisabled
              : s.submitBtnEnabled,
            isAnswerComplete && !submitting && pressed && s.submitBtnPressed,
          ]}
        >
          <Text
            style={[
              s.submitBtnText,
              !isAnswerComplete || submitting
                ? s.submitBtnTextDisabled
                : s.submitBtnTextEnabled,
              isAnswerComplete && !submitting && s.submitBtnTextEnabled,
            ]}
          >
            {submitLabel}
          </Text>
        </Pressable>
      </View>
    </>
  );
}
