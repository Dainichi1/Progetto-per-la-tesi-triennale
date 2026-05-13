import React from "react";
import { View, Text, Image } from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import styles from "./InfoBoxes.styles";

export default function InfoBoxes({
  tipoLabel = "Tipologia di gioco",
  creditiLabel = "Crediti in palio",
  credits = 0,
}) {
  const creditsText = String(Number.isFinite(+credits) ? +credits : 0);

  return (
    <View style={styles.wrapper}>
      {/* Box sinistro: titolo sopra, immagine sotto, pillola sovrapposta */}
      <View style={[styles.card, styles.leftCard, { marginRight: 12 }]}>
        <Text style={styles.title}>{tipoLabel}</Text>
        <Image
          source={require("../../../../assets/images/avatar1.png")}
          style={styles.leftImage}
          resizeMode="contain"
        />
        <View style={styles.pillBadge}>
          <Text style={styles.pillText}>Caccia al Tesoro</Text>
        </View>
      </View>

      {/* Box destro: titolo + moneta a filo in basso, numero sovrapposto */}
      <View style={[styles.card, styles.rightCard]}>
        <Text style={styles.title}>{creditiLabel}</Text>

        {/* Numero sovrapposto con gradiente marrone */}
        <View style={styles.rightNumberWrapper} pointerEvents="none">
          <MaskedView
            maskElement={<Text style={styles.creditNumber}>{creditsText}</Text>}
          >
            <LinearGradient
              colors={["#E8C88F", "#A86A2F", "#6B3F16"]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.gradientFill}
            >
              {/* testo di supporto trasparente per definire l'area del gradiente */}
              <Text style={[styles.creditNumber, { opacity: 0 }]}>
                {creditsText}
              </Text>
            </LinearGradient>
          </MaskedView>
        </View>

        {/* moneta a filo in basso */}
        <Image
          source={require("../../../../assets/icons/orange_credit.png")}
          style={styles.rightCoin}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}
