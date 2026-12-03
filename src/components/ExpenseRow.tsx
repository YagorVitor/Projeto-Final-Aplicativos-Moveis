import React, { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { categoryFor, inputDate, money, type Expense } from "../domain/expense";
import { colors, Icon, s } from "./ui";
export const ExpenseRow = memo(function ExpenseRow({
  expense,
}: {
  expense: Expense;
}) {
  const category = categoryFor(expense.category);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${expense.title}, ${money(expense.amountCents)}, ${category.label}, ${inputDate(expense.date)}. Ver detalhes.`}
      onPress={() =>
        router.push({ pathname: "/expense/[id]", params: { id: expense.id } })
      }
      style={({ pressed }) => [
        s.row,
        {
          gap: 12,
          paddingVertical: 15,
          borderBottomWidth: 1,
          borderColor: colors.line,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 15,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: category.background,
        }}
      >
        <Icon name={category.icon} color={category.color} size={21} />
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <Text
          numberOfLines={1}
          style={{ color: colors.ink, fontWeight: "600", fontSize: 14 }}
        >
          {expense.title}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 11 }}>
          {category.label} · {inputDate(expense.date)}
        </Text>
      </View>
      <View style={{ alignItems: "flex-end", gap: 5 }}>
        <Text style={{ color: colors.ink, fontWeight: "700", fontSize: 14 }}>
          {money(expense.amountCents)}
        </Text>
        <Text style={{ color: colors.muted, fontSize: 11 }}>
          {expense.payment}
        </Text>
      </View>
      <Icon name="chevron-forward" size={14} color={colors.muted} />
    </Pressable>
  );
});
