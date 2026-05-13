import React from "react";
import { Modal, View, Text, Pressable, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import s from "./ExitOverlay.styles";
import GradientButton from "../../../../components/GradientButton";

export default function ExitOverlay({ visible, onRequestClose, onConfirm }) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      {/* backdrop */}
      <Pressable style={s.backdrop} onPress={onRequestClose} />

      {/* sheet */}
      <View style={[s.sheet, { paddingBottom: (insets?.bottom ?? 0) + 32 }]}>
        <Text style={s.title}>Vuoi uscire dalla caccia al tesoro?</Text>
        <Text style={s.subtitle}>
          Potrai ricominciare in qualsiasi momento.
        </Text>

        {/* immagine logout senza sfondi */}
        <Image
          source={require("../../../../assets/images/logout.png")}
          style={s.illustration}
          resizeMode="contain"
        />

        {/* bottoni */}
        <View style={s.buttonsRow}>
          <Pressable
            onPress={onRequestClose}
            android_ripple={{ color: "rgba(0,0,0,0.06)" }}
            style={({ pressed }) => [
              s.btn,
              s.btnCancel,
              pressed && s.btnPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Annulla"
          >
            <Text style={[s.btnText, s.btnCancelText]}>Annulla</Text>
          </Pressable>

          <GradientButton
            title="Conferma"
            onPress={onConfirm}
            textColor="#0B0B0B"
            style={s.confirmGradientBtn}
          />
        </View>
      </View>
    </Modal>
  );
}
