import React, { useRef, useState, useCallback } from "react";
import { StyleSheet, View, SafeAreaView, BackHandler } from "react-native";
import PagerView from "react-native-pager-view";
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from "@react-navigation/native";

import StepOne from "./StepOne";
import StepTwo from "./StepTwo";
import StepThree from "./StepThree";
import StepFour from "./StepFour";
import StepFive from "./StepFive";

import ProgressIndicator from "./ProgressIndicator";
import GradientButtonWelcome from "../../../../components/GradientButtonWelcome";
import FlatButtonTutorial from "../../../../components/FlatButtonAccess";

const TutorialPager = () => {
  const pagerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigation = useNavigation();
  const route = useRoute();

  // Permette l’uscita solo quando la abilitiamo esplicitamente (tramite i bottoni)
  const allowExitRef = useRef(false);

  // Parametri eventualmente passati quando si apre il tutorial
  const {
    huntId,
    playerId,
    latitude,
    longitude,
    apiBase,
    huntTitle,
    viaMenu: viaMenuParam,
  } = route.params ?? {};

  // true se sono arrivato qui dalla pagina "Tutorial"
  const viaMenu = viaMenuParam === true;

  const handlePageSelected = (e) => setCurrentIndex(e.nativeEvent.position);

  // Blocca hardware back (Android) e qualunque “pop” (iOS/Android)
  useFocusEffect(
    useCallback(() => {
      // Intercetta ogni tentativo di lasciare la screen
      const subBeforeRemove = navigation.addListener("beforeRemove", (e) => {
        if (allowExitRef.current) return; // consenti l'uscita solo quando l'abbiamo sbloccata
        e.preventDefault();
      });

      // Hardware back Android
      const subHardware = BackHandler.addEventListener(
        "hardwareBackPress",
        () => true // true = evento consumato, quindi non esce
      );

      return () => {
        subBeforeRemove();
        subHardware.remove();
      };
    }, [navigation])
  );

  const goToAccess = () => {
    allowExitRef.current = true; // sblocca uscita prima di navigare
    navigation.navigate("HuntAccess", {
      huntId,
      playerId,
      latitude,
      longitude,
      apiBase,
      huntTitle,
    });
  };

  const handleNext = () => {
    if (currentIndex < 4) {
      pagerRef.current?.setPage(currentIndex + 1);
      return;
    }
    // ultima pagina
    if (viaMenu) {
      // "Capito" -> torno alla sezione Tutorial
      allowExitRef.current = true;
      navigation.goBack();
    } else {
      // "Inizia" -> entro nella caccia
      goToAccess();
    }
  };

  const handleSkipOrClose = () => {
    if (viaMenu) {
      // "Chiudi" -> torno alla sezione Tutorial
      allowExitRef.current = true;
      navigation.goBack();
    } else {
      // "Salta" -> entro direttamente nella caccia
      goToAccess();
    }
  };

  const isLast = currentIndex === 4;

  // Etichette dinamiche
  const primaryTitle = isLast ? (viaMenu ? "Capito" : "Inizia") : "Avanti";
  const secondaryTitle = viaMenu ? "Chiudi" : "Salta";

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.swipeContainer}>
        <PagerView
          style={styles.pagerView}
          initialPage={0}
          onPageSelected={handlePageSelected}
          ref={pagerRef}
        >
          <View key="1">
            <StepOne />
          </View>
          <View key="2">
            <StepTwo />
          </View>
          <View key="3">
            <StepThree />
          </View>
          <View key="4">
            <StepFour />
          </View>
          <View key="5">
            <StepFive />
          </View>
        </PagerView>
      </View>

      <ProgressIndicator currentIndex={currentIndex} total={5} />

      <View style={styles.buttonsContainer}>
        <View style={styles.buttonGroup}>
          {!isLast ? (
            <>
              <GradientButtonWelcome
                title={primaryTitle}
                onPress={handleNext}
              />
              <FlatButtonTutorial
                title={secondaryTitle}
                onPress={handleSkipOrClose}
                style={{ marginTop: 20 }}
              />
            </>
          ) : (
            <>
              <GradientButtonWelcome
                title={primaryTitle}
                onPress={handleNext}
              />
              {/* Spacer per mantenere l'altezza complessiva coerente */}
              <View style={{ height: 63 }} />
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  swipeContainer: { flex: 1 },
  pagerView: { flex: 1 },
  buttonsContainer: { alignItems: "center", marginBottom: 40 },
  buttonGroup: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 20,
  },
});

export default TutorialPager;
