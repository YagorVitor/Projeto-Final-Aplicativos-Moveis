import React, { useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useExpenses } from "../../context/ExpensesContext";
import { categoryFor, inputDate, money } from "../../domain/expense";
import {
  AlertBox,
  Brand,
  Button,
  Card,
  colors,
  EmptyState,
  Eyebrow,
  fonts,
  Heading,
  Icon,
  ModeBanner,
  Page,
  s,
} from "../../components/ui";
import { ConfirmModal } from "../../components/ConfirmModal";
export default function ExpenseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { expenses, remove, loading, busy } = useExpenses();
  const expense = expenses.find((item) => item.id === id);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function deleteExpense() {
    setError(null);
    try {
      await remove(id);
      router.replace("/history");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível excluir.",
      );
      setConfirm(false);
    }
  }
  if (!expense)
    return (
      <Page>
        <Brand back />
        <Heading title={loading ? "Um instante…" : "Despesa não encontrada."} />
        <ModeBanner />
        <EmptyState
          message="Volte ao histórico para consultar as despesas disponíveis."
          action="Ver despesas"
          onAction={() => router.replace("/history")}
        />
      </Page>
    );
  const category = categoryFor(expense.category);
  return (
    <Page>
      <View style={{ maxWidth: 650, width: "100%", alignSelf: "center" }}>
        <Brand back />
        <Heading
          title="Um olhar mais de perto."
          subtitle="Os detalhes também contam a sua história."
        />
        <ModeBanner />
        <Card style={{ gap: 24 }}>
          <View style={{ alignItems: "center", gap: 16, paddingVertical: 18 }}>
            <View
              style={{
                padding: 20,
                borderRadius: 24,
                backgroundColor: category.background,
              }}
            >
              <Icon name={category.icon} size={33} color={category.color} />
            </View>
            <Eyebrow>{category.label.toUpperCase()}</Eyebrow>
            <Text
              style={{
                fontSize: 39,
                color: colors.ink,
                fontFamily: fonts.serif,
              }}
            >
              {money(expense.amountCents)}
            </Text>
            <Text style={s.cardTitle}>{expense.title}</Text>
          </View>
          {[
            ["Quando", inputDate(expense.date)],
            ["Pagamento", expense.payment],
            ["Categoria", category.label],
          ].map(([label, value]) => (
            <View
              key={label}
              style={[
                s.row,
                {
                  justifyContent: "space-between",
                  paddingBottom: 16,
                  borderBottomWidth: 1,
                  borderColor: colors.line,
                },
              ]}
            >
              <Text style={s.body}>{label}</Text>
              <Text style={{ color: colors.ink, fontWeight: "600" }}>
                {value}
              </Text>
            </View>
          ))}
          {expense.note ? (
            <View style={{ gap: 8 }}>
              <Eyebrow>OBSERVAÇÃO</Eyebrow>
              <Text style={s.body}>{expense.note}</Text>
            </View>
          ) : null}
          {error ? <AlertBox message={error} /> : null}
          <Button
            title="Editar despesa"
            icon="create-outline"
            onPress={() =>
              router.push({
                pathname: "/expense/new",
                params: { id: expense.id },
              })
            }
            disabled={busy || loading}
          />
          <Button
            title="Excluir despesa"
            icon="trash-outline"
            secondary
            danger
            onPress={() => setConfirm(true)}
            disabled={busy || loading}
          />
        </Card>
        <ConfirmModal
          visible={confirm}
          title="Excluir esta despesa?"
          message={`“${expense.title}”, de ${money(expense.amountCents)}, será removida. Essa ação não pode ser desfeita no app.`}
          confirmLabel="Sim, excluir despesa"
          onConfirm={() => void deleteExpense()}
          onCancel={() => setConfirm(false)}
          busy={busy}
          danger
        />
      </View>
    </Page>
  );
}
