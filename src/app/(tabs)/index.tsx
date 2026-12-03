import React from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useExpenses } from "../../context/ExpensesContext";
import {
  categoryTotals,
  money,
  monthExpenses,
  totalExpenses,
} from "../../domain/expense";
import {
  Brand,
  Button,
  Card,
  colors,
  Eyebrow,
  fonts,
  Heading,
  Icon,
  ModeBanner,
  MonthPicker,
  Page,
  s,
  EmptyState,
} from "../../components/ui";
import { ExpenseRow } from "../../components/ExpenseRow";
import { Donut } from "../../components/Donut";
export default function Overview() {
  const { expenses, month, budgets, mode, loading, busy } = useExpenses();
  const items = monthExpenses(expenses, month);
  const total = totalExpenses(items),
    budget = budgets[month] ?? 0;
  const wide = useWindowDimensions().width >= 850;
  const topCategories = categoryTotals(items).filter(
    (category) => category.total > 0,
  );
  return (
    <Page>
      <Brand />
      <Heading
        title={"Seu dinheiro,\nmais claro."}
        subtitle="Menos preocupação. Mais espaço para o que importa."
      />
      <MonthPicker />
      <ModeBanner />
      <View style={[styles.grid, wide && { flexDirection: "row" }]}>
        <View style={{ flex: wide ? 1.15 : undefined, gap: 18 }}>
          <LinearGradient
            colors={["#123E35", "#215347"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}
          >
            <View style={s.section}>
              <Text style={styles.heroLabel}>DESPESAS DO MÊS</Text>
              <View style={styles.pill}>
                <View style={styles.dot} />
                <Text style={styles.pillText}>
                  {mode === "firebase"
                    ? "Firebase"
                    : mode === "demo"
                      ? "Exemplo"
                      : "A conectar"}
                </Text>
              </View>
            </View>
            <Text style={styles.total}>{money(total)}</Text>
            <Text style={styles.heroDescription}>
              {items.length === 1
                ? "1 despesa registrada"
                : `${items.length} despesas registradas`}{" "}
              · um passo de cada vez
            </Text>
            <View style={styles.heroDivider} />
            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroLabel}>MÉDIA POR DESPESA</Text>
                <Text style={styles.heroValue}>
                  {money(items.length ? Math.round(total / items.length) : 0)}
                </Text>
              </View>
              <View style={styles.sun}>
                <Icon name="sunny-outline" color={colors.green} size={42} />
              </View>
            </View>
          </LinearGradient>
          <Button
            title="Nova despesa"
            icon="add"
            onPress={() => router.push("/expense/new")}
            disabled={mode === "setup" || loading || busy}
          />
          <Card style={{ gap: 13 }}>
            <View style={s.section}>
              <Eyebrow>SEU PLANO DO MÊS</Eyebrow>
              <Icon name="flag-outline" size={19} />
            </View>
            <Text style={s.cardTitle}>
              {budget
                ? total <= budget
                  ? `${money(budget - total)} para respirar`
                  : `${money(total - budget)} além do plano`
                : "Um plano que cabe na sua vida."}
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{
                min: 0,
                max: 100,
                now: budget
                  ? Math.min(100, Math.round((total / budget) * 100))
                  : 0,
              }}
              style={styles.track}
            >
              <View
                style={[
                  styles.fill,
                  {
                    width: `${budget ? Math.min(100, (total / budget) * 100) : 0}%`,
                    backgroundColor:
                      total > budget && budget ? "#AF5C42" : "#72964B",
                  },
                ]}
              />
            </View>
            <Text style={s.body}>
              {budget
                ? `${money(total)} de ${money(budget)} planejados.`
                : "Defina um limite mensal para acompanhar seu ritmo."}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/budget")}
            >
              <Text style={s.link}>
                {budget ? "Ajustar meu orçamento" : "Criar meu orçamento"} ↗
              </Text>
            </Pressable>
          </Card>
        </View>
        <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
          <Card>
            <View style={s.section}>
              <Text style={s.cardTitle}>Para onde vai</Text>
              <Icon name="analytics-outline" size={20} />
            </View>
            {items.length ? (
              <View style={{ alignItems: "center", gap: 18 }}>
                <Donut expenses={items} />
                <View style={{ width: "100%", gap: 13 }}>
                  {topCategories.map((category) => (
                    <View key={category.id} style={[s.row, { gap: 8 }]}>
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: category.color,
                        }}
                      />
                      <Text
                        style={{ color: colors.muted, fontSize: 12, flex: 1 }}
                      >
                        {category.label}
                      </Text>
                      <Text
                        style={{
                          color: colors.ink,
                          fontWeight: "600",
                          fontSize: 12,
                        }}
                      >
                        {money(category.total)}
                      </Text>
                      <Text
                        style={{
                          color: colors.muted,
                          fontSize: 11,
                          width: 38,
                          textAlign: "right",
                        }}
                      >
                        {Math.round((category.total / total) * 100)}%
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <EmptyState
                title="Cada categoria conta."
                message="Seu mapa de gastos aparece aqui depois da primeira despesa."
              />
            )}
          </Card>
          <View style={styles.tip}>
            <Icon name="sparkles-outline" color="#567545" />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={[s.cardTitle, { fontSize: 14 }]}>
                Pequenos hábitos, mais clareza.
              </Text>
              <Text style={[s.body, { fontSize: 12 }]}>
                Anotar um gasto leva segundos. Entender seus hábitos faz a
                diferença.
              </Text>
            </View>
          </View>
        </View>
      </View>
      <Card style={{ marginTop: 22 }}>
        <View style={s.section}>
          <Text style={s.cardTitle}>Últimas despesas</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver todas as despesas"
            onPress={() => router.push("/history")}
          >
            <Text style={s.link}>Ver todas ↗</Text>
          </Pressable>
        </View>
        <FlatList
          data={items.slice(0, 4)}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => <ExpenseRow expense={item} />}
          ListEmptyComponent={
            <EmptyState
              title={
                loading ? "Preparando seu resumo…" : "Seu mês começa aqui."
              }
              message="As despesas deste mês vão aparecer nesta lista."
            />
          }
        />
      </Card>
      <Text style={styles.footer}>
        CLAREIA · CUIDAR DO AGORA É ABRIR ESPAÇO PARA O DEPOIS.
      </Text>
    </Page>
  );
}
const styles = StyleSheet.create({
  grid: { gap: 20 },
  hero: { padding: 25, borderRadius: 26, overflow: "hidden" },
  heroLabel: {
    color: "#C2D7C9",
    fontSize: 9,
    letterSpacing: 1.2,
    fontWeight: "600",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF12",
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 20,
  },
  dot: { width: 5, height: 5, borderRadius: 4, backgroundColor: colors.green },
  pillText: { color: "#DCEACB", fontSize: 9 },
  total: {
    fontSize: 43,
    letterSpacing: -1.5,
    color: colors.white,
    fontFamily: fonts.serif,
  },
  heroDescription: { color: "#CBDED2", fontSize: 11, marginTop: 9 },
  heroDivider: { height: 1, backgroundColor: "#FFFFFF25", marginVertical: 24 },
  heroValue: {
    fontSize: 21,
    fontWeight: "600",
    color: "#F2F6E5",
    marginTop: 9,
  },
  sun: {
    width: 57,
    height: 57,
    borderRadius: 40,
    backgroundColor: "#FFFFFF0A",
    justifyContent: "center",
    alignItems: "center",
  },
  track: {
    height: 7,
    borderRadius: 5,
    backgroundColor: colors.pale,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 5 },
  tip: {
    flexDirection: "row",
    gap: 12,
    padding: 18,
    borderRadius: 20,
    backgroundColor: "#EEF2E4",
  },
  footer: {
    color: "#82907F",
    textAlign: "center",
    fontSize: 8,
    letterSpacing: 1,
    marginTop: 28,
    lineHeight: 15,
  },
});
