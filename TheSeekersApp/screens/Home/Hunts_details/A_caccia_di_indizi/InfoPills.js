import React, { useMemo } from "react";
import { View, Image, Text } from "react-native";
import styles from "./InfoPills.styles";

/* ==== helpers ==== */
function coerceBool(v) {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.trim().toLowerCase() === "true";
  return !!v;
}
function coerceNumber(v) {
  if (v == null) return null;
  if (typeof v === "number") return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/* ==== prezzo: allineato a StickyActionBar ==== */
function currencySymbol(c) {
  if (c == null) return "€";
  const v = String(c).trim().toUpperCase();
  if (v === "0" || v === "EUR" || v === "€") return "€";
  return v; // fallback (es. "USD")
}
function formatNumberIt(n) {
  if (typeof n !== "number") return n;
  return n.toLocaleString("it-IT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
function formatPrice(price) {
  if (price == null) return "—";
  if (typeof price === "string") return price; // già formattato a monte
  if (typeof price === "number") return `€ ${formatNumberIt(price)}`;
  if (typeof price === "object") {
    const amt =
      typeof price.amount === "number"
        ? formatNumberIt(price.amount)
        : price.amount;
    const cur = currencySymbol(price.currency);
    return `${cur} ${amt}`;
  }
  return String(price);
}

function accessibilityLabel(v) {
  if (v == null) return "Accessibilità non indicata";
  return coerceBool(v)
    ? "Percorso accessibile per disabili"
    : "Percorso non accessibile per disabili";
}
const isFiniteNum = (v) => Number.isFinite(Number(v));
function formatDuration(hours, minutes, legacyMinutes) {
  const H = isFiniteNum(hours) ? Number(hours) : null;
  const M = isFiniteNum(minutes) ? Number(minutes) : null;
  const LM = isFiniteNum(legacyMinutes) ? Number(legacyMinutes) : null;

  const hasH = H != null && H > 0;
  const hasM = M != null && M >= 0;

  if (hasH && hasM) return `${H}h ${M}m`;
  if (hasH) return `${H}h`;
  if (hasM) return `${M}m`;
  if (LM != null) return `${LM}m`;
  return "—";
}

/* ==== difficulty → icon mapping (robusto a varianti) ==== */
const LEVEL_ICONS = {
  easy: require("../../../../assets/icons/level1.png"),
  medium: require("../../../../assets/icons/level2.png"),
  hard: require("../../../../assets/icons/level3.png"),
};

function normalizeDifficulty(d) {
  if (!d) return null;
  const raw = String(d).trim().toLowerCase();

  if (["easy", "facile", "low", "1", "lvl1", "level1"].includes(raw))
    return "easy";
  if (["medium", "medio", "med", "2", "lvl2", "level2"].includes(raw))
    return "medium";
  if (["hard", "difficile", "high", "3", "lvl3", "level3"].includes(raw))
    return "hard";

  return null; // sconosciuto → fallback
}

export default function InfoPills(props) {
  const isFree = coerceBool(props.isFree ?? props.data?.isFree);
  const price = props.price ?? props.data?.price ?? null;

  // NEW: ore + minuti
  const durationHours = coerceNumber(
    props.durationHours ?? props.data?.durationHours
  );
  const durationMinutes = coerceNumber(
    props.durationMinutes ?? props.data?.durationMinutes
  );
  const legacyMinutes = coerceNumber(props.data?.durationMinutes);

  const difficultyRaw =
    props.difficultyLevel ?? props.data?.difficultyLevel ?? null;
  const isAccessible = props.isAccessible ?? props.data?.isAccessible;

  const priceLabel = useMemo(
    () => (isFree ? "Gratis" : formatPrice(price)),
    [isFree, price]
  );

  const durationLabel = useMemo(
    () => formatDuration(durationHours, durationMinutes, legacyMinutes),
    [durationHours, durationMinutes, legacyMinutes]
  );

  const difficultyLabel = useMemo(() => {
    const v = (difficultyRaw ?? "").toString().trim();
    return v || "—";
  }, [difficultyRaw]);

  // Scegli icona dinamica (fallback: livello 1 se non riconosciuto)
  const difficultyIcon = useMemo(() => {
    const norm = normalizeDifficulty(difficultyRaw);
    if (norm && LEVEL_ICONS[norm]) return LEVEL_ICONS[norm];
    return LEVEL_ICONS.easy; // fallback sicuro
  }, [difficultyRaw]);

  const accessLabel = useMemo(
    () => accessibilityLabel(isAccessible),
    [isAccessible]
  );

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* 1) Prezzo */}
        <View style={[styles.pill, styles.pillWithText, styles.pillAuto]}>
          <Image
            source={require("../../../../assets/icons/euro.png")}
            style={styles.icon}
            resizeMode="contain"
          />
          <Text
            style={[styles.pillText, { textAlign: "center" }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {priceLabel}
          </Text>
        </View>

        {/* 2) Durata */}
        <View style={[styles.pill, styles.pillWithText, styles.pillAuto]}>
          <Image
            source={require("../../../../assets/icons/clock.png")}
            style={styles.icon}
            resizeMode="contain"
          />
          <Text
            style={[styles.pillText, { textAlign: "center" }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {durationLabel}
          </Text>
        </View>

        {/* 3) Difficoltà con icona dinamica */}
        <View style={[styles.pill, styles.pillWithText, styles.pillRight]}>
          <Image
            source={difficultyIcon}
            style={styles.icon}
            resizeMode="contain"
          />
          <Text
            style={[styles.pillText, { textAlign: "center" }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
          >
            {difficultyLabel}
          </Text>
        </View>
      </View>

      {/* Pillola lunga: Accessibilità */}
      <View style={styles.longPill}>
        <Image
          source={require("../../../../assets/icons/man.png")}
          style={styles.icon}
          resizeMode="contain"
        />
        <Text
          style={[styles.pillText, { flex: 1, textAlign: "center" }]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {accessLabel}
        </Text>
      </View>
    </View>
  );
}
