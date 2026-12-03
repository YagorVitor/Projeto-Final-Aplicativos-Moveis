import React, { useState } from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useExpenses } from "../../context/ExpensesContext";
import {
  CATEGORIES,
  categoryIds,
  filterExpenses,
  money,
  monthExpenses,
  totalExpenses,
  type CategoryId,
} from "../../domain/expense";
import {
  Brand,
  Button,
  Card,
  Chips,
  colors,
  EmptyState,
  Field,
  Heading,
  IconButton,
  ModeBanner,
  MonthPicker,
  Page,
  s,
} from "../../components/ui";
import { ExpenseRow } from "../../components/ExpenseRow";
export default function History() {
  const params = useLocalSearchParams<{ category?: string }>();
  const initialCategory = categoryIds.includes(params.category as CategoryId)
    ? (params.category as CategoryId)
    : "all";
  return (
    <HistoryList key={initialCategory} initialCategory={initialCategory} />
  );
}
function HistoryList({
  initialCategory,
}: {
  initialCategory: CategoryId | "all";
}) {
  const { expenses, month, refresh, loading, mode, busy } = useExpenses();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">(initialCategory);
  const items = filterExpenses(monthExpenses(expenses, month), query, category);
  return (
    <Page scroll={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={() => void refresh()}
            tintColor={colors.ink}
          />
        }
        ListHeaderComponent={
          <View>
            <Brand />
            <Heading
              title="Cada gasto, uma história."
              subtitle="Encontre, revise e entenda suas despesas."
            />
            <MonthPicker />
            <ModeBanner />
            <View style={{ gap: 16, marginBottom: 18 }}>
              <View style={[s.row, { gap: 9 }]}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Buscar despesas"
                    placeholder="Nome, categoria ou observação"
                    value={query}
                    onChangeText={setQuery}
                    returnKeyType="search"
                  />
                </View>
                <View style={{ paddingTop: 22 }}>
                  <IconButton
                    icon="refresh-outline"
                    label="Atualizar despesas"
                    disabled={loading || busy || mode !== "firebase"}
                    onPress={() => void refresh()}
                  />
                </View>
              </View>
              <Chips
                label="Filtrar por categoria"
                value={category}
                onChange={setCategory}
                options={[
                  { value: "all" as const, label: "Todas" },
                  ...CATEGORIES.map((c) => ({
                    value: c.id,
                    label: c.label,
                    icon: c.icon,
                  })),
                ]}
              />
              <Button
                title="Nova despesa"
                icon="add"
                onPress={() => router.push("/expense/new")}
                disabled={mode === "setup" || loading || busy}
              />
              <Card
                style={{
                  padding: 16,
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={s.body}>
                  {items.length}{" "}
                  {items.length === 1 ? "resultado" : "resultados"}
                </Text>
                <Text
                  style={{ color: colors.ink, fontSize: 19, fontWeight: "700" }}
                >
                  {money(totalExpenses(items))}
                </Text>
              </Card>
            </View>
          </View>
        }
        renderItem={({ item }) => <ExpenseRow expense={item} />}
        ListEmptyComponent={
          <EmptyState
            title={
              loading
                ? "Buscando suas despesas…"
                : query || category !== "all"
                  ? "Nenhum resultado por aqui."
                  : "Ainda está tudo em branco."
            }
            message={
              query || category !== "all"
                ? "Tente outra busca ou limpe os filtros para ver mais despesas."
                : "Comece com uma despesa pequena. O resto fica mais claro aos poucos."
            }
            action={query || category !== "all" ? "Limpar filtros" : undefined}
            onAction={() => {
              setQuery("");
              setCategory("all");
            }}
          />
        }
      />
    </Page>
  );
}
