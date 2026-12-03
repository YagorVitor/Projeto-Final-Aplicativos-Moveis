import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { useExpenses } from "../../context/ExpensesContext";
import {
  CATEGORIES,
  formSchema,
  inputDate,
  isoDate,
  moneyInput,
  parseMoney,
  PAYMENTS,
  today,
  type ExpenseForm,
} from "../../domain/expense";
import {
  AlertBox,
  Brand,
  Button,
  Card,
  Chips,
  colors,
  EmptyState,
  Field,
  Heading,
  ModeBanner,
  Page,
  s,
} from "../../components/ui";
export default function ExpenseEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { expenses, loading } = useExpenses();
  const existing = expenses.find((expense) => expense.id === id);
  if (id && !existing)
    return (
      <Page>
        <Brand back />
        <EmptyState
          title={loading ? "Carregando despesa…" : "Despesa não encontrada."}
          message="Volte ao histórico para escolher uma despesa disponível."
        />
      </Page>
    );
  // A chave recria o formulário quando o registro muda e preserva o rascunho durante erros de rede.
  return <Editor key={id ?? "new"} id={id} />;
}
function Editor({ id }: { id?: string }) {
  const { expenses, add, update, mode, loading, busy } = useExpenses();
  const existing = expenses.find((expense) => expense.id === id);
  const [saveError, setSaveError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseForm>({
    resolver: zodResolver(formSchema),
    defaultValues: existing
      ? {
          title: existing.title,
          amount: moneyInput(existing.amountCents),
          category: existing.category,
          date: inputDate(existing.date),
          payment: existing.payment,
          note: existing.note,
        }
      : {
          title: "",
          amount: "",
          category: "food",
          date: inputDate(today()),
          payment: "Pix",
          note: "",
        },
  });
  const submit = handleSubmit(async (values) => {
    setSaveError(null);
    try {
      const data = {
        title: values.title,
        amountCents: parseMoney(values.amount)!,
        category: values.category,
        date: isoDate(values.date),
        payment: values.payment,
        note: values.note,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      if (existing) await update(existing.id, data);
      else await add(data);
      if (Platform.OS !== "web")
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      if (router.canGoBack()) router.back();
      else router.replace("/history");
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar. Seu formulário foi mantido.",
      );
    }
  });
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Page>
        <View style={{ maxWidth: 650, width: "100%", alignSelf: "center" }}>
          <Brand back />
          <Heading
            title={
              existing ? "Um ajuste, mais clareza." : "Anote. Respire. Siga."
            }
            subtitle={
              existing
                ? "Atualize os detalhes desta despesa."
                : "Cada pequeno registro ajuda a entender o todo."
            }
          />
          <ModeBanner />
          <Card style={{ gap: 23 }}>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <Field
                  label="Quanto você gastou? (R$)"
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.amount?.message}
                  style={{
                    fontSize: 34,
                    fontWeight: "600",
                    paddingVertical: 20,
                    color: colors.ink,
                  }}
                />
              )}
            />
            <Controller
              control={control}
              name="title"
              render={({ field }) => (
                <Field
                  label="Com o que foi?"
                  placeholder="Ex.: almoço depois da aula"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  maxLength={70}
                  error={errors.title?.message}
                />
              )}
            />
            <View style={{ gap: 10 }}>
              <Text style={s.label}>Categoria</Text>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Chips
                    label="Categoria da despesa"
                    options={CATEGORIES.map((c) => ({
                      value: c.id,
                      label: c.label,
                      icon: c.icon,
                    }))}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.category ? (
                <Text style={s.fieldError}>{errors.category.message}</Text>
              ) : null}
            </View>
            <Controller
              control={control}
              name="date"
              render={({ field }) => (
                <Field
                  label="Quando foi?"
                  placeholder="DD/MM/AAAA"
                  keyboardType="numbers-and-punctuation"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  maxLength={10}
                  error={errors.date?.message}
                />
              )}
            />
            <View style={{ gap: 10 }}>
              <Text style={s.label}>Como você pagou?</Text>
              <Controller
                control={control}
                name="payment"
                render={({ field }) => (
                  <Chips
                    label="Forma de pagamento"
                    options={PAYMENTS.map((value) => ({ value, label: value }))}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </View>
            <Controller
              control={control}
              name="note"
              render={({ field }) => (
                <Field
                  label="Uma observação (opcional)"
                  placeholder="Algo que vale lembrar…"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  multiline
                  maxLength={240}
                  error={errors.note?.message}
                />
              )}
            />
            {saveError ? (
              <AlertBox
                title="A despesa não foi confirmada"
                message={saveError}
              />
            ) : null}
            <Button
              title={existing ? "Salvar alterações" : "Salvar despesa"}
              icon="checkmark"
              loading={isSubmitting}
              disabled={mode === "setup" || busy || loading}
              onPress={() => void submit()}
            />
            <Text style={[s.body, { textAlign: "center", fontSize: 11 }]}>
              {mode === "firebase"
                ? "Seus dados serão guardados no Firebase."
                : "Demonstração: este registro fica apenas nesta sessão."}
            </Text>
          </Card>
          <Button
            title="Cancelar e voltar"
            secondary
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/history")
            }
            disabled={isSubmitting}
          />
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}
