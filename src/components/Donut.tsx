import React from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { categoryTotals, totalExpenses, type Expense } from "../domain/expense";
import { colors, s } from "./ui";
export function Donut({ expenses }: { expenses: Expense[] }) {
  const total = totalExpenses(expenses);
  const countLabel = expenses.length === 1 ? "despesa" : "despesas";
  const categories = categoryTotals(expenses).filter(
    (category) => category.total > 0,
  );
  const radius = 63,
    circumference = 2 * Math.PI * radius;
  return (
    <View
      accessible
      accessibilityLabel={`Distribuição de ${expenses.length} ${countLabel} por categoria. Valores na legenda.`}
      style={{
        width: 164,
        height: 164,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={164}
        height={164}
        viewBox="0 0 164 164"
        style={{ position: "absolute" }}
      >
        <Circle
          cx={82}
          cy={82}
          r={radius}
          stroke={colors.pale}
          strokeWidth={17}
          fill="none"
        />
        {categories.map((category, index) => {
          const length = (category.total / total) * circumference;
          const offset = categories
            .slice(0, index)
            .reduce((sum, c) => sum + (c.total / total) * circumference, 0);
          return (
            <Circle
              key={category.id}
              cx={82}
              cy={82}
              r={radius}
              stroke={category.color}
              strokeWidth={17}
              fill="none"
              strokeDasharray={`${Math.max(0, length - (length < circumference ? 4 : 0))} ${circumference}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 82 82)"
            />
          );
        })}
      </Svg>
      <Text style={{ color: colors.ink, fontSize: 30, fontWeight: "700" }}>
        {expenses.length}
      </Text>
      <Text style={[s.body, { fontSize: 11 }]}>{countLabel}</Text>
    </View>
  );
}
