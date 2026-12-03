import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useExpenses } from "../../context/ExpensesContext";
import {
  categoryTotals,
  money,
  moneyInput,
  monthExpenses,
  parseMoney,
  totalExpenses,
} from "../../domain/expense";
import {
  AlertBox,
  Brand,
  Button,
  Card,
  colors,
  EmptyState,
  Eyebrow,
  Field,
  Heading,
  Icon,
  ModeBanner,
  MonthPicker,
  Page,
  s,
} from "../../components/ui";
export default function Budget() {
  const { month, budgets } = useExpenses();
  const currentBudget = budgets[month];
  return <BudgetContent key={`${month}-${currentBudget}`} />;
}
function BudgetContent() {
  const {
    month,
    expenses,
    budgets,
    saveBudget,
    busy,
    loading,
    mode,
    budgetError,
  } = useExpenses();
  const currentBudget = budgets[month];
  const [input, setInput] = useState(
    currentBudget ? moneyInput(currentBudget) : "",
  );
  const [validation, setValidation] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const items = monthExpenses(expenses, month),
    total = totalExpenses(items);
  const ratio = currentBudget ? total / currentBudget : 0;
  async function submit() {
    const cents = parseMoney(input);
    if (cents === null) {
      setValidation(
        "Informe um limite maior que zero, com até duas casas decimais.",
      );
      return;
    }
    setValidation(undefined);
    setError(null);
    try {
      await saveBudget(cents);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o orçamento.",
      );
    }
  }
  return (
    <Page>
      <Brand />
      <Heading
        title="Dê espaço aos seus planos."
        subtitle="Um limite realista. Uma rotina mais tranquila."
      />
      <MonthPicker />
      <ModeBanner />
      <View style={{ gap: 20 }}>
        <Card style={{ gap: 20 }}>
          <View style={s.section}>
            <Eyebrow>ORÇAMENTO MENSAL</Eyebrow>
            <Icon name="flag-outline" />
          </View>
          <Text style={s.cardTitle}>
            {currentBudget
              ? ratio > 1
                ? "Hora de ajustar a rota."
                : "Seu plano está em movimento."
              : "Quanto faz sentido para este mês?"}
          </Text>
          {currentBudget ? (
            <View style={{ gap: 14 }}>
              <Text
                style={{
                  fontSize: 30,
                  fontWeight: "600",
                  color: ratio > 1 ? colors.red : colors.ink,
                }}
              >
                {money(Math.abs(currentBudget - total))}
              </Text>
              <Text style={s.body}>
                {ratio > 1
                  ? "acima do limite planejado"
                  : "disponíveis no seu planejamento"}
              </Text>
              <View
                accessibilityRole="progressbar"
                accessibilityValue={{
                  min: 0,
                  max: 100,
                  now: Math.min(100, Math.round(ratio * 100)),
                }}
                style={{
                  height: 10,
                  backgroundColor: colors.pale,
                  borderRadius: 8,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${Math.min(100, ratio * 100)}%`,
                    backgroundColor: ratio > 1 ? colors.red : "#73984C",
                    borderRadius: 8,
                  }}
                />
              </View>
              <Text style={s.body}>
                {Math.round(ratio * 100)}% do orçamento usado · {money(total)}{" "}
                de {money(currentBudget)}
              </Text>
            </View>
          ) : null}
          <Field
            label="Limite do mês (R$)"
            placeholder="Ex.: 1200,00"
            keyboardType="decimal-pad"
            value={input}
            onChangeText={setInput}
            error={validation}
            editable={!busy && !loading}
          />
          {error ? <AlertBox message={error} /> : null}
          <Button
            title="Salvar orçamento"
            icon="checkmark"
            onPress={() => void submit()}
            loading={busy}
            disabled={mode === "setup" || loading || !!budgetError}
          />
          <Text style={[s.body, { fontSize: 11 }]}>
            O limite é separado por mês. Ele ajuda a planejar e não bloqueia
            novos registros.
          </Text>
        </Card>
        <Card>
          <View style={s.section}>
            <Text style={s.cardTitle}>Seu mês por categoria</Text>
            <Icon name="pie-chart-outline" />
          </View>
          {items.length ? (
            categoryTotals(items)
              .filter((c) => c.total > 0)
              .map((c) => (
                <Pressable
                  key={c.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver despesas de ${c.label}: ${money(c.total)}`}
                  onPress={() =>
                    router.push({
                      pathname: "/history",
                      params: { category: c.id },
                    })
                  }
                  style={{ paddingVertical: 13, gap: 10 }}
                >
                  <View style={[s.row, { gap: 10 }]}>
                    <Icon name={c.icon} color={c.color} size={19} />
                    <Text style={{ color: colors.ink, flex: 1, fontSize: 13 }}>
                      {c.label}
                    </Text>
                    <Text
                      style={{
                        color: colors.ink,
                        fontWeight: "600",
                        fontSize: 13,
                      }}
                    >
                      {money(c.total)}
                    </Text>
                    <Icon name="chevron-forward" size={14} />
                  </View>
                  <View
                    style={{
                      height: 5,
                      backgroundColor: c.background,
                      borderRadius: 4,
                    }}
                  >
                    <View
                      style={{
                        width: `${(c.total / total) * 100}%`,
                        height: 5,
                        borderRadius: 4,
                        backgroundColor: c.color,
                      }}
                    />
                  </View>
                </Pressable>
              ))
          ) : (
            <EmptyState
              title="Um mapa para suas escolhas."
              message="Depois de cadastrar suas despesas, veja quais categorias ocupam mais espaço no mês."
            />
          )}
        </Card>
      </View>
    </Page>
  );
}
