import React from "react";
import { Stack } from "expo-router/stack";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Pressable, Text, View } from "react-native";
import { ExpensesProvider, useExpenses } from "../context/ExpensesContext";
import { colors, Icon } from "../components/ui";
function Feedback() {
  const { notice, clearNotice } = useExpenses();
  if (!notice) return null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        bottom: 90,
        left: 20,
        right: 20,
        alignItems: "center",
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${notice} Fechar aviso.`}
        onPress={clearNotice}
        style={{
          backgroundColor: colors.ink,
          borderRadius: 16,
          padding: 16,
          gap: 10,
          flexDirection: "row",
          alignItems: "center",
          maxWidth: 500,
        }}
      >
        <Icon name="checkmark-circle" color={colors.green} />
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: colors.white, flexShrink: 1, lineHeight: 20 }}
        >
          {notice}
        </Text>
        <Icon name="close" color={colors.white} size={16} />
      </Pressable>
    </View>
  );
}
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ExpensesProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.canvas },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="expense/new" />
          <Stack.Screen name="expense/[id]" />
        </Stack>
        <Feedback />
      </ExpensesProvider>
    </SafeAreaProvider>
  );
}
