import React, { useRef, useState } from "react";
import { StyleSheet, View, SafeAreaView } from "react-native";
import PagerView from "react-native-pager-view";
import { useNavigation, useRoute } from "@react-navigation/native";

import StepOne from "./StepOne";
import StepTwo from "./StepTwo";
import StepThree from "./StepThree";
import StepFour from "./StepFour";
import StepFive from "./StepFive";

import ProgressIndicator from "./ProgressIndicator";
import GradientButtonWelcome from "../../components/GradientButtonWelcome";
import FlatButtonTutorial from "../../components/FlatButtonAccess";

const TutorialPager = () => {
  const pagerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigation = useNavigation();
  const route = useRoute();

  // true se sono arrivato al tutorial dal menu (cercatore->tutorial->introduzione)
  const viaMenu = route?.params?.viaMenu === true;

  const handlePageSelected = (e) => {
    setCurrentIndex(e.nativeEvent.position);
  };

  const handleNext = () => {
    if (currentIndex < 4) {
      pagerRef.current?.setPage(currentIndex + 1);
    } else {
      // Ultima pagina
      if (viaMenu) {
        // "Capito" -> chiudo e torno indietro
        navigation.goBack();
      } else {
        // "Inizia a giocare" -> vado alla Main
        navigation.navigate("Main");
      }
    }
  };

  const handleSkipOrClose = () => {
    if (viaMenu) {
      // "Chiudi" -> torno alla schermata precedente
      navigation.goBack();
    } else {
      // "Salta" -> vado alla Main
      navigation.navigate("Main");
    }
  };

  const isLast = currentIndex === 4;

  // Etichette dinamiche
  const primaryTitle = isLast
    ? viaMenu
      ? "Capito"
      : "Inizia a giocare"
    : "Avanti";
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
              {/* Spacer invisibile per compensare il secondo bottone mancante */}
              <View style={{ height: 63 }} />
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  swipeContainer: {
    flex: 1,
  },
  pagerView: {
    flex: 1,
  },
  buttonsContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  buttonGroup: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 20,
  },
});

export default TutorialPager;
