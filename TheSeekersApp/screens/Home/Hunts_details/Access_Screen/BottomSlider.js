// screens/Home/Hunts_details/BottomSlider.js
import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
  memo,
} from "react";
import {
  Animated,
  View,
  Pressable,
  Text,
  Platform,
  Image,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import s from "./BottomSlider.styles";

const GREY_BOX = "#E9EAEC";
const MEDIA_HOST = "https://hub.theseekers.it";

/**
 * Props:
 * - title, initialOpen, maxHeight, peekHeight, infoBoxText
 * - items: [{ id, name, description, type, imageThumbPath?, imageThumbUrl?, imagePath?, imageUrl?, unlocked?: boolean }]
 * - maxItems?: number (default 6)
 * - showLockedBadge?: boolean (default true)
 * - onItemPress?: (item) => void
 * - onOpenChange?: (isOpen:boolean) => void
 * - children?: ReactNode
 */

/* ============== Media URL helpers ============== */
const normalizeMediaUrl = (input) => {
  if (!input) return null;
  const str = String(input).trim();
  if (!str) return null;

  // già path “interno” -> mappa su hub.theseekers.it
  if (str.startsWith("/GamesMedia/")) return `${MEDIA_HOST}${str}`;

  try {
    const u = new URL(str);
    // migra domini api/“naked” → hub, mantenendo solo il path GamesMedia
    if (
      u.pathname.startsWith("/GamesMedia/") &&
      ["theseekers.it", "api.theseekers.it", "hub.theseekers.it"].includes(
        u.hostname
      )
    ) {
      return `${MEDIA_HOST}${u.pathname}`;
    }
    return str;
  } catch {
    // non è una URL assoluta, lascio così (potrebbe essere gestita dal caller)
    return str;
  }
};

const resolveThumbUri = (it) => {
  if (!it) return null;
  const candidate =
    it.imageThumbPath ??
    it.imageThumbUrl ??
    it.imagePath ??
    it.imageUrl ??
    null;
  const abs = normalizeMediaUrl(candidate);
  // encodeURI evita spazi/caratteri strani senza rompere querystring
  return abs ? encodeURI(abs) : null;
};

/* ============== Component ============== */
function BottomSliderInner({
  title = "Oggetti Collezionati",
  initialOpen = false,
  maxHeight,
  peekHeight,
  infoBoxText = "Qui trovi tutti gli oggetti che hai collezionato durante la caccia al tesoro",
  items = [],
  maxItems = 6,
  showLockedBadge = true,
  onItemPress,
  onOpenChange,
  children,
}) {
  const { height: screenH, width: screenW } = useWindowDimensions();

  // ---- Dimensionamento pannello
  const CLOSED_HEIGHT = useMemo(() => {
    const base = Math.max(280, Math.round(screenH * 0.5));
    if (typeof maxHeight === "number" && maxHeight > 200) {
      return Math.min(maxHeight, Math.max(base, 260));
    }
    return Math.min(520, base);
  }, [screenH, maxHeight]);

  const OPEN_EXTRA = 160;
  const OPENED_HEIGHT = useMemo(() => {
    const maxOpen = Math.round(screenH * 0.78);
    return Math.min(maxOpen, CLOSED_HEIGHT + OPEN_EXTRA);
  }, [screenH, CLOSED_HEIGHT]);

  const PEEK = useMemo(() => {
    const MIN_PEEK = 140;
    const RATIO_PEEK = 0.36;
    if (typeof peekHeight === "number") {
      return Math.max(
        MIN_PEEK,
        Math.min(CLOSED_HEIGHT - 24, Math.round(peekHeight))
      );
    }
    return Math.max(MIN_PEEK, Math.round(CLOSED_HEIGHT * RATIO_PEEK));
  }, [peekHeight, CLOSED_HEIGHT]);

  const closedOffset = Math.max(0, CLOSED_HEIGHT - PEEK);

  const [open, setOpen] = useState(Boolean(initialOpen));
  const translateY = useRef(
    new Animated.Value(initialOpen ? 0 : closedOffset)
  ).current;

  const animateTo = useCallback(
    (toVal) => {
      Animated.timing(translateY, {
        toValue: toVal,
        duration: 260,
        useNativeDriver: true,
      }).start();
    },
    [translateY]
  );

  const setOpenAndNotify = useCallback(
    (next) => {
      setOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange]
  );

  const toggle = useCallback(() => {
    const next = !open;
    setOpenAndNotify(next);
    animateTo(next ? 0 : closedOffset);
  }, [open, animateTo, closedOffset, setOpenAndNotify]);

  // Sincronizza quando cambiano initialOpen / dimensioni (es rotazione)
  useEffect(() => {
    const wantOpen = Boolean(initialOpen);
    setOpenAndNotify(wantOpen);
    animateTo(wantOpen ? 0 : closedOffset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOpen, closedOffset, animateTo, screenW, screenH]);

  const currentHeight = open ? OPENED_HEIGHT : CLOSED_HEIGHT;

  // ---- Griglia 2-per-riga
  const H_PAD = 20;
  const GAP = 10;
  const safeW = Math.max(320, screenW || 0);
  const boxW = useMemo(
    () => Math.floor((safeW - H_PAD * 2 - GAP) / 2),
    [safeW]
  );
  const boxH = useMemo(() => Math.max(92, Math.round(boxW * 0.62)), [boxW]);

  // ---- Prepara slot (riempi fino a 2/4/6… in base a maxItems)
  const trimmed = useMemo(
    () => (Array.isArray(items) ? items.slice(0, Math.max(0, maxItems)) : []),
    [items, maxItems]
  );
  const evenCap = useMemo(
    () => Math.max(2, Math.min(maxItems, Math.ceil(trimmed.length / 2) * 2)),
    [trimmed.length, maxItems]
  );
  const slots = useMemo(() => {
    const arr = [...trimmed];
    while (arr.length < evenCap) arr.push(null);
    return arr;
  }, [trimmed, evenCap]);

  return (
    <View pointerEvents="box-none" style={s.wrapper}>
      <Animated.View
        style={[
          s.sheet,
          { height: currentHeight, transform: [{ translateY }] },
          Platform.OS === "android" && s.elevated,
        ]}
      >
        {/* Handle + titolo pill */}
        <View style={s.handleArea}>
          <Pressable
            onPress={toggle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={s.chevronBtn}
            accessibilityRole="button"
            accessibilityLabel={open ? "Chiudi pannello" : "Apri pannello"}
          >
            <Ionicons
              name={open ? "chevron-down" : "chevron-up"}
              size={20}
              color="#0A0A0A"
            />
          </Pressable>

          <View style={s.titlePill}>
            <Text style={s.titlePillText}>{title}</Text>
          </View>
        </View>

        {/* Avatar */}
        <View
          style={s.imageWrap}
          accessible
          accessibilityLabel="Avatar collezionista"
        >
          <Image
            source={require("../../../../assets/images/avatar3.png")}
            style={s.avatar}
            resizeMode="contain"
          />
        </View>

        {/* Info box */}
        <View
          style={s.infoBoxWrap}
          accessible
          accessibilityLabel="Descrizione oggetti collezionati"
        >
          <View style={s.infoBox}>
            <Text style={s.infoBoxText} numberOfLines={2}>
              {infoBoxText}
            </Text>
          </View>
        </View>

        {/* Griglia 2-per-riga */}
        <View
          style={[
            s.grid,
            { columnGap: GAP, rowGap: GAP, paddingHorizontal: H_PAD },
          ]}
        >
          {slots.map((it, idx) => {
            const hasItem = !!it;
            const unlocked = hasItem ? it.unlocked ?? true : false;
            const thumbUri = hasItem && unlocked ? resolveThumbUri(it) : null;
            const bgColor = unlocked ? "#FFFFFF" : GREY_BOX;

            return (
              <Pressable
                key={hasItem ? `${it.id}` : `placeholder-${idx}`}
                style={[
                  s.gridItem,
                  {
                    width: boxW,
                    height: boxH,
                    borderRadius: 18,
                    overflow: "hidden",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: bgColor,
                  },
                ]}
                onPress={() => {
                  if (hasItem && unlocked && onItemPress) onItemPress(it);
                }}
                disabled={!hasItem || !unlocked}
                accessibilityRole="button"
                accessibilityLabel={
                  hasItem
                    ? unlocked
                      ? `Oggetto collezionato: ${it.name ?? "senza nome"}`
                      : `Oggetto bloccato`
                    : "Slot oggetto vuoto"
                }
              >
                {/* sbloccato → mostra immagine */}
                {hasItem && unlocked && thumbUri ? (
                  <Image
                    source={{ uri: thumbUri }}
                    style={{ width: "68%", height: "68%" }}
                    resizeMode="contain"
                    onError={() =>
                      console.log("[BottomSlider] thumb load error:", thumbUri)
                    }
                  />
                ) : null}

                {/* sbloccato ma senza immagine → placeholder minimale */}
                {hasItem && unlocked && !thumbUri ? (
                  <View
                    style={{
                      width: "68%",
                      height: "68%",
                      borderRadius: 12,
                      backgroundColor: "#F2F3F5",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons name="image" size={20} color="#8B8B8B" />
                  </View>
                ) : null}

                {/* bloccato → badge opzionale */}
                {hasItem && !unlocked && showLockedBadge ? (
                  <View
                    style={{
                      position: "absolute",
                      right: 8,
                      top: 8,
                      backgroundColor: "#FFFFFF",
                      borderRadius: 12,
                      paddingHorizontal: 6,
                      paddingVertical: 4,
                    }}
                  >
                    <Ionicons name="lock-closed" size={14} color="#222" />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {/* extra content */}
        <View style={s.content}>{children}</View>
      </Animated.View>
    </View>
  );
}

export default memo(BottomSliderInner);
