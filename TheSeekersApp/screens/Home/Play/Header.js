import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import styles from "./Header.styles";

export default function Header({ onSearchPress }) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <View>
          <View style={styles.titleWrapper}>
            <Text style={styles.title}>Giochi</Text>
            <Image
              source={require("../../../assets/images/binoculars-success.png")}
              style={styles.icon}
            />
          </View>
          <Text style={styles.subtitle}>
            Scopri tutte le cacce al {"\n"}tesoro disponibili
          </Text>
        </View>
        <Pressable style={styles.searchButton} onPress={onSearchPress}>
          <Image
            source={require("../../../assets/images/magnifying_glass.png")}
            style={styles.searchIcon}
          />
        </Pressable>
      </View>
    </View>
  );
}
