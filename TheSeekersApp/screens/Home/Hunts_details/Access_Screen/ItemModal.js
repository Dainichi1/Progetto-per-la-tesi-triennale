import React from "react";
import { Modal, View, Text, Image, Pressable } from "react-native";
import s from "./ItemModal.styles";

// Normalizza verso hub.theseekers.it per qualsiasi path /GamesMedia/...
const MEDIA_HOST = "https://hub.theseekers.it";
const normalizeMediaUrl = (input) => {
  if (!input) return null;
  const s = String(input).trim();
  if (!s) return null;

  // Path relativo
  if (s.startsWith("/GamesMedia/")) return `${MEDIA_HOST}${s}`;

  // URL assoluto: se è theseekers.it/api.theseekers.it con /GamesMedia → rimappa su hub
  try {
    const u = new URL(s);
    if (
      u.pathname.startsWith("/GamesMedia/") &&
      (u.hostname === "theseekers.it" || u.hostname === "api.theseekers.it")
    ) {
      return `${MEDIA_HOST}${u.pathname}`;
    }
    return s;
  } catch {
    return s; // stringa non-URL, la lasciamo com’è
  }
};

export default function ItemModal({ visible, item, onClose }) {
  if (!visible) return null;

  // PRIORITÀ: dropItem -> imagePath
  // fallback compatibili per sicurezza.
  const rawImage =
    item?.imagePath ?? // preferito (dropItem.imagePath)
    item?.imageUrl ?? // compatibilità legacy
    item?.imageThumbPath ?? // ulteriore fallback
    item?.imageThumbUrl ??
    null; // ulteriore fallback

  const imageUri = rawImage ? encodeURI(normalizeMediaUrl(rawImage)) : null;

  const { name, description, type } = item || {};

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <View style={s.container}>
          {/* Close */}
          <Pressable
            onPress={onClose}
            style={s.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Chiudi"
          >
            <Text style={s.closeTxt}>✕</Text>
          </Pressable>

          {/* Box immagine con pillola sovrapposta */}
          <View style={s.imageBox}>
            {!!imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={s.image}
                resizeMode="contain"
                onError={(e) =>
                  console.log(
                    "[ItemModal] image load error",
                    imageUri,
                    e?.nativeEvent
                  )
                }
              />
            )}

            {!!type && (
              <View style={s.pill}>
                <Text style={s.pillTxt}>{type}</Text>
              </View>
            )}
          </View>

          {/* Card scura con titolo e descrizione */}
          <View style={s.infoCard}>
            {!!name && <Text style={s.title}>{name}</Text>}
            {!!description && <Text style={s.desc}>{description}</Text>}
          </View>
        </View>
      </View>
    </Modal>
  );
}
