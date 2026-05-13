// StickyActionBar.jsx
import React, { useMemo, useRef, useState, useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import s from "./StickyActionBar.styles";

/* ==== helpers (coerenti con InfoPills) ==== */
function coerceBool(v) {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.trim().toLowerCase() === "true";
  return !!v;
}

const currencySymbol = (c) => {
  if (c == null) return "€";
  const v = String(c).trim().toUpperCase();
  if (v === "0" || v === "EUR" || v === "€") return "€";
  return v; // fallback: mostra ciò che arriva (es. USD)
};

const formatNumberIt = (n) =>
  typeof n === "number"
    ? n.toLocaleString("it-IT", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : n;

/** estrae importo numerico da vari formati (string | number | { amount,currency } | formatted) */
function getNumericAmount(price) {
  if (price == null) return NaN;
  if (typeof price === "number") return price;
  if (typeof price === "string") {
    // rimuove eventuali simboli e spazi, usa virgola come decimale
    const cleaned = price.replace(/[^\d,.-]/g, "").replace(",", ".");
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : NaN;
  }
  if (typeof price === "object") {
    if (price.amount != null) {
      return typeof price.amount === "number"
        ? price.amount
        : Number(String(price.amount).replace(",", "."));
    }
    if (price.formattedPrice) {
      return getNumericAmount(price.formattedPrice);
    }
  }
  return NaN;
}

function formatPrice(price) {
  if (price == null) return "—";
  if (typeof price === "string") return price;
  if (typeof price === "number") return `€ ${formatNumberIt(price)}`;
  if (typeof price === "object") {
    const amt =
      typeof price.amount === "number"
        ? formatNumberIt(price.amount)
        : price.amount != null
        ? price.amount
        : price.formattedPrice != null
        ? price.formattedPrice
        : null;

    if (amt == null) return "—";
    // se formattedPrice è già completo, restituiscilo
    if (price.formattedPrice && typeof price.formattedPrice === "string") {
      return price.formattedPrice;
    }
    const cur = currencySymbol(price.currency);
    return `${cur} ${amt}`;
  }
  return String(price);
}

/**
 * Barra azioni “sticky” sopra al footer.
 *
 * Props compatibili:
 * - labelLeft="Costo"
 * - isFree / price / data={{isFree, price}}
 * - ctaLabel, onPressCta
 * - hideLeft
 * - footerHeight, extraBottom, safeBottom
 * - paddingV, style
 * - onHeightChange
 * - disabled, loading (opzionali)
 */
export default function StickyActionBar({
  labelLeft = "Costo",

  // Dati principali (come in InfoPills)
  isFree: isFreeProp,
  price: priceProp,
  data, // opzionale: se passi direttamente l'oggetto detail { isFree, price }

  // Legacy (tollerato)
  valueLeft, // non usato per il prezzo, lasciato per retro-compat

  ctaLabel,
  onPressCta = () => {},
  hideLeft = false,

  // posizionamento rispetto al footer
  footerHeight = 0,
  extraBottom = 0,
  safeBottom = 0,

  // style
  paddingV = 18,
  style,

  // nuovo: comunica l’altezza al genitore per regolare lo scroll
  onHeightChange,

  // opzionali
  disabled = false,
  loading = false,
}) {
  // sempre sopra al footer: nessun overlap negativo
  const bottom = Math.max(0, safeBottom + extraBottom + footerHeight);

  // Dati come nelle pillole
  const isFree = coerceBool(isFreeProp ?? data?.isFree);
  const price = priceProp ?? data?.price ?? null;

  const leftValueToShow = useMemo(() => {
    if (hideLeft) return "";
    if (valueLeft != null) return String(valueLeft); // per retro-compat
    return isFree ? "Gratis" : formatPrice(price);
  }, [hideLeft, valueLeft, isFree, price]);

  const amount = useMemo(() => getNumericAmount(price), [price]);
  const isPaid = useMemo(
    () => isFree === false && Number.isFinite(amount) && amount > 0,
    [isFree, amount]
  );

  const resolvedCtaLabel = useMemo(() => {
    if (loading) return "Attendere…";
    if (ctaLabel) return ctaLabel;
    return isPaid ? "Acquista" : "Gioca";
  }, [ctaLabel, isPaid, loading]);

  // prevenzione doppi tap rapidi
  const tapping = useRef(false);
  const [pressedOnce, setPressedOnce] = useState(false);
  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    if (tapping.current) return;
    tapping.current = true;
    setPressedOnce(true);
    try {
      onPressCta?.();
    } finally {
      // rilascio al prossimo frame
      requestAnimationFrame(() => {
        tapping.current = false;
      });
    }
  }, [disabled, loading, onPressCta]);

  return (
    <View pointerEvents="box-none" style={[s.wrapper, { bottom }]}>
      <View
        style={[s.bar, { paddingVertical: paddingV }, style]}
        accessibilityRole="summary"
        accessibilityLabel="Barra azioni fissa sopra il footer"
        onLayout={(e) => onHeightChange?.(e.nativeEvent.layout.height)}
      >
        {!hideLeft && (
          <View style={s.leftBox}>
            <Text style={s.leftLabel}>{labelLeft}</Text>
            <Text
              style={s.leftValue}
              accessibilityLabel={`Costo ${leftValueToShow}`}
            >
              {leftValueToShow}
            </Text>
          </View>
        )}

        <Pressable
          onPress={handlePress}
          disabled={disabled || loading}
          android_ripple={{ color: "rgba(0,0,0,0.06)", borderless: false }}
          style={({ pressed }) => [
            s.cta,
            hideLeft && { flexGrow: 1 },
            (pressed || pressedOnce) && s.ctaPressed,
            (disabled || loading) && { opacity: 0.6 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={resolvedCtaLabel}
          accessibilityState={{ disabled: disabled || loading }}
          testID="sticky-actionbar-cta"
        >
          <Text style={s.ctaText}>{resolvedCtaLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
