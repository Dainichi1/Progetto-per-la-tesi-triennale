import React, { useMemo } from "react";
import { Pressable, Text, Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import styles from "./Footer.styles";

export default function Footer({ activeTab, setActiveTab }) {
  const insets = useSafeAreaInsets();
  const BAR_H = 64; // altezza visiva della barra

  const tabs = useMemo(
    () => [
      {
        key: "portfolio",
        label: "Portafoglio",
        icon: require("../../../assets/images/wallet.png"),
      },
      {
        key: "play",
        label: "Gioca",
        icon: require("../../../assets/images/binoculars.png"),
      },
      {
        key: "profile",
        label: "Cercatore",
        icon: require("../../../assets/images/user.png"),
      },
    ],
    []
  );

  return (
    <View
      style={[
        styles.footerContainer,
        {
          height: BAR_H + insets.bottom,
          paddingBottom: insets.bottom,
        },
      ]}
      pointerEvents="box-none"
    >
      <View style={[styles.footerBar, { height: BAR_H }]}>
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          const iconStyle = isActive
            ? tab.key === "play"
              ? styles.footerIconPlaySelected
              : styles.footerIconActive
            : tab.key === "play"
            ? styles.footerIconPlayInactive
            : styles.footerIcon;

          return (
            <Pressable
              key={tab.key}
              testID={`tab-${tab.key}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              style={styles.tab}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => {
                if (!isActive) setActiveTab?.(tab.key);
              }}
            >
              <View style={styles.iconWrapper}>
                <Image
                  source={tab.icon}
                  style={iconStyle}
                  resizeMode="contain"
                />
              </View>
              <Text
                style={[
                  styles.footerLabel,
                  isActive && styles.footerLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
