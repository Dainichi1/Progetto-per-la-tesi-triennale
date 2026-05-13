import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { RecentHuntCard } from "./HomeGames";

export default function HorizontalCardSlider({ hunts, onPressHunt }) {
  if (!hunts || hunts.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {hunts.map((h) => (
          <RecentHuntCard
            key={h.id}
            hunt={h}
            onPress={() => onPressHunt?.(h)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24, paddingLeft: 16 },
  scrollContainer: { paddingRight: 16 },
});
