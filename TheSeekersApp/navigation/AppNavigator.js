import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";

// Access
import WelcomeScreen from "../screens/Access/WelcomeScreen";
import LoginScreen from "../screens/Access/LoginScreen";
import RegistrationScreen from "../screens/Registration/RegistrationScreen";
import Successfull from "../screens/Registration/SuccessfullScreen";
import UnsuccessfullScreen from "../screens/Registration/UnsuccessfullScreen";
import FirstLoginScreen from "../screens/Access/FirstLoginScreen";
import LoadingScreen from "../screens/Splashscreen/LoadingScreen";
import HuntHelpScreen from "../screens/Home/Hunts_details/Game/HelpScreen/HuntHelpScreen";

// Tutorial “generico”
import Tutorial from "../screens/Tutorial/TutorialPager";
import TutorialScreen from "../screens/Home/Profile/TutorialScreen";

// HOME
import PlayScreen from "../screens/Home/Play/PlayScreen";
import WalletScreen from "../screens/Home/Wallet/WalletScreen";

// PROFILO
import ProfileData from "../screens/Home/Profile/ProfileData";
import ProfileScreen from "../screens/Home/Profile/ProfileScreen";
import Information from "../screens/Home/Profile/Information";
import AppInfo from "../screens/Home/Profile/AppInfo";
import Credits from "../screens/Home/Profile/Credits";

// DETTAGLI CACCIA
import ACacciaDiIndiziScreen from "../screens/Home/Hunts_details/A_caccia_di_indizi/ACacciaDiIndiziScreen";

// Tutorial della caccia
import HuntTutorialPager from "../screens/Home/Hunts_details/Hunt_Tutorial/TutorialPager";

// Access Screen della caccia
import AccessScreen from "../screens/Home/Hunts_details/Access_Screen/AccessScreen";

// Menù (nuovo)
import MenuScreen from "../screens/Home/Hunts_details/Access_Screen/MenuScreen";
import DiaryScreen from "../screens/Home/Hunts_details/Access_Screen/DiaryScreen";
import HuntIntroductionScreen from "../screens/Home/Hunts_details/Access_Screen/HuntIntroductionScreen";

// *** schermata di gioco ***
import HuntGameClueScreen from "../screens/Home/Hunts_details/Game/ClueScreen/HuntGameClueScreen";
import HuntGameEnigmaScreen from "../screens/Home/Hunts_details/Game/EnigmaScreen/HuntGameEnigmaScreen";
import ErrorScreen from "../screens/Home/Hunts_details/Game/ErrorScreen/ErrorScreen";
import CorrectScreen from "../screens/Home/Hunts_details/Game/CorrectScreen/CorrectScreen";
import DiaryInfoScreen from "../screens/Home/Hunts_details/Game/DiaryInfo/DiaryInfoScreen";
import ClosingMessage from "../screens/Home/Hunts_details/Game/ClosingMessage/ClosingMessage";
import ClosingMessageII from "../screens/Home/Hunts_details/Game/ClosingMessageII/ClosingMessageII";
import FinalSummary from "../screens/Home/Hunts_details/Game/FinalSummary/FinalSummary";
import ComplimentScreen from "../screens/Home/Hunts_details/Game/ComplimentScreen/ComplimentScreen";
import GemmeScreen from "../screens/Home/Wallet/Gemme/GemmeScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Loading"
        screenOptions={{ headerShown: false }}
      >
        {/* Splash */}
        <Stack.Screen name="Loading" component={LoadingScreen} />

        {/* Access */}
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen
          name="RegistrationScreen"
          component={RegistrationScreen}
        />
        <Stack.Screen name="Successfull" component={Successfull} />
        <Stack.Screen name="Unsuccessfull" component={UnsuccessfullScreen} />
        <Stack.Screen name="FirstLogin" component={FirstLoginScreen} />
        <Stack.Screen name="Tutorial" component={Tutorial} />
        <Stack.Screen name="TutorialScreen" component={TutorialScreen} />

        {/* Home */}
        <Stack.Screen name="Main" component={PlayScreen} />
        <Stack.Screen name="WalletScreen" component={WalletScreen} />

        {/* Hunt Details */}
        <Stack.Screen
          name="ACacciaDiIndizi"
          component={ACacciaDiIndiziScreen}
        />
        <Stack.Screen
          name="HuntTutorial"
          component={HuntTutorialPager}
          options={{
            headerShown: false,
            gestureEnabled: false, // disabilita swipe-back iOS
          }}
        />

        {/* Access Screen della caccia */}
        <Stack.Screen
          name="HuntAccess"
          component={AccessScreen}
          options={{
            headerShown: true,
            title: "",
            gestureEnabled: false, // blocca swipe-back iOS
            headerBackVisible: false, // nasconde il pulsante back
            headerLeft: () => null, // ulteriore sicurezza
          }}
        />

        {/* Menù (aperto dall'icona dei binocoli) */}
        <Stack.Screen
          name="HuntMenu"
          component={MenuScreen}
          options={{ headerShown: true, title: "Menù" }}
        />

        <Stack.Screen
          name="HuntIntroduction"
          component={HuntIntroductionScreen}
          options={{
            headerShown: true,
            gestureEnabled: false, // niente swipe-back iOS
            headerBackVisible: false, // nasconde il pulsante back
            headerLeft: () => null, // ulteriore sicurezza
          }}
        />

        {/* Diario */}
        <Stack.Screen name="DiaryScreen" component={DiaryScreen} />

        {/* *** NUOVO: Gioco *** */}
        <Stack.Screen
          name="HuntGame"
          component={HuntGameClueScreen}
          options={{ headerShown: true }}
        />
        <Stack.Screen
          name="HuntHelp"
          component={HuntHelpScreen}
          options={{ headerShown: true }}
        />
        {/* Profilo */}
        <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
        <Stack.Screen name="ProfileData" component={ProfileData} />
        <Stack.Screen name="Information" component={Information} />
        <Stack.Screen name="AppInfo" component={AppInfo} />
        <Stack.Screen name="Credits" component={Credits} />
        <Stack.Screen
          name="HuntGameEnigma"
          component={HuntGameEnigmaScreen}
          options={{ headerShown: true }}
        />
        <Stack.Screen
          name="HuntError"
          component={ErrorScreen}
          options={{ headerShown: true }}
        />
        <Stack.Screen
          name="HuntCorrect"
          component={CorrectScreen}
          options={{
            headerShown: true,
            gestureEnabled: false, // niente swipe-back iOS
            headerBackVisible: false, // nasconde il pulsante back
            headerLeft: () => null, // ulteriore sicurezza
          }}
        />
        <Stack.Screen
          name="DiaryInfo"
          component={DiaryInfoScreen}
          options={{
            headerShown: false,
            gestureEnabled: false, // evita swipe-back iOS anche se il componente non ha ancora eseguito setOptions
            headerBackVisible: false, // non si vede comunque, ma teniamolo coerente
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="ClosingMessage"
          component={ClosingMessage}
          options={{
            headerShown: false, // la screen è full-screen
            gestureEnabled: false, // blocca swipe-back iOS
            headerBackVisible: false,
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="ClosingMessageII"
          component={ClosingMessageII}
          options={{
            headerShown: false,
            gestureEnabled: false,
            headerBackVisible: false,
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="FinalSummary"
          component={FinalSummary}
          options={{
            headerShown: false, // è full-screen
            gestureEnabled: false, // blocca swipe-back iOS
            headerBackVisible: false,
            headerLeft: () => null,
          }}
        />
        <Stack.Screen
          name="ComplimentScreen"
          component={ComplimentScreen}
          options={{
            headerShown: false,
            gestureEnabled: false, // blocca swipe-back iOS
            headerBackVisible: false, // nessun tasto back
            headerLeft: () => null, // ulteriore sicurezza
          }}
        />
        <Stack.Screen
          name="GemmeScreen"
          component={GemmeScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
