import React from "react";
import { Tabs } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, Icon, type IconName } from "../../components/ui";
const tabIcon = (name: IconName, focused: boolean) => (
  <Icon name={name} color={focused ? colors.ink : "#7D8980"} size={22} />
);
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: "#7D8980",
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
          height: 64 + Math.max(insets.bottom, 12),
          paddingBottom: Math.max(insets.bottom, 12),
          paddingTop: 9,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
        sceneStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Visão geral",
          tabBarIcon: ({ focused }) =>
            tabIcon(focused ? "grid" : "grid-outline", focused),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "Despesas",
          tabBarIcon: ({ focused }) =>
            tabIcon(focused ? "receipt" : "receipt-outline", focused),
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: "Orçamento",
          tabBarIcon: ({ focused }) =>
            tabIcon(focused ? "pie-chart" : "pie-chart-outline", focused),
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: "Sobre",
          tabBarIcon: ({ focused }) =>
            tabIcon(focused ? "leaf" : "leaf-outline", focused),
        }}
      />
    </Tabs>
  );
}
