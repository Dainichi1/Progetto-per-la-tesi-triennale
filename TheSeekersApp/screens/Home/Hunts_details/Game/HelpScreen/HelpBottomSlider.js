import React, { useState } from "react";
import { View, Text, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import s from "./HelpBottomSlider.styles";

export default function HelpBottomSlider({ onUnlock, disabled = false }) {
  const insets = useSafeAreaInsets();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const onPrimaryPress = () => {
    if (disabled) return;
    // apre la vista di conferma
    setConfirmOpen(true);
  };

  const onCancel = () => {
    // torna allo slider chiuso
    setConfirmOpen(false);
  };

  const onConfirm = () => {
    onUnlock?.();
  };

  return (
    <View
      style={[
        s.wrap,
        {
          paddingBottom: (insets?.bottom ?? 0) + (confirmOpen ? 28 : 20),
          paddingTop: confirmOpen ? 20 : 12,
        },
      ]}
    >
      {confirmOpen ? (
        /* ====== VISTA CONFERMA ====== */
        <View style={s.confirmWrap}>
          <Text style={s.confirmText} numberOfLines={3}>
            In cambio dell'aiuto rinuncerai ad 1 credito.{"\n"}Confermi?
          </Text>

          <Image
            source={require("../../../../../assets/images/coin.png")}
            style={s.confirmCoin}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />

          <View style={s.confirmButtonsRow}>
            <Pressable
              onPress={onCancel}
              android_ripple={{ color: "rgba(0,0,0,0.06)" }}
              style={({ pressed }) => [
                s.confirmBtn,
                s.confirmCancel,
                pressed && s.btnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Annulla"
            >
              <Text style={[s.confirmBtnText, s.confirmCancelText]}>
                Annulla
              </Text>
            </Pressable>

            <Pressable
              onPress={onConfirm}
              android_ripple={{ color: "rgba(0,0,0,0.06)" }}
              style={({ pressed }) => [
                s.confirmBtn,
                s.confirmUnlock,
                pressed && s.btnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Conferma sblocco aiuto"
            >
              <Text style={[s.confirmBtnText, s.confirmUnlockText]}>
                Sblocca
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        /* ====== VISTA CHIUSA ====== */
        <>
          {/* Colonna sinistra: testo + moneta */}
          <View style={s.leftCol}>
            <Text style={s.label}>Rinuncerai ad</Text>

            <View style={s.creditRow} accessibilityRole="text">
              <Image
                source={require("../../../../../assets/images/coin.png")}
                style={s.coin}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
              <Text style={s.creditText}>
                <Text style={s.creditNumber}>1</Text> credito
              </Text>
            </View>
          </View>

          {/* Pulsante a destra */}
          <Pressable
            onPress={onPrimaryPress}
            disabled={disabled}
            android_ripple={{ color: "rgba(0,0,0,0.06)", borderless: true }}
            style={({ pressed }) => [
              s.unlockBtn,
              (pressed || disabled) && s.unlockBtnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Sblocca aiuto"
          >
            <Text style={s.unlockText}>Sblocca</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
