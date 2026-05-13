import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MainScreen from "../screens/Home/MainScreen";
import ProfileStack from "./ProfileStack";
import PortfolioStub from "../screens/Portfolio/PortfolioScreen";
import Footer from "../components/Footer/Footer";

const Tab = createBottomTabNavigator();

export default function RootTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Play"
      tabBar={(props) => <Footer {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Portfolio" component={PortfolioStub} />
      <Tab.Screen name="Play" component={MainScreen} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
}
