import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
  type StyleProp,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useIsFocused } from "expo-router";
import { useExpenses } from "../context/ExpensesContext";
import { currentMonth, monthLabel, shiftMonth } from "../domain/expense";

export const colors = {
  ink: "#163E35",
  muted: "#67716B",
  canvas: "#F6F7F2",
  white: "#FFFFFF",
  line: "#E3E8DF",
  green: "#BEE27D",
  red: "#A13737",
  pale: "#EAF1E7",
};
export const fonts = {
  serif:
    Platform.OS === "ios"
      ? "Georgia"
      : Platform.OS === "android"
        ? "serif"
        : "Georgia, serif",
};
export type IconName = React.ComponentProps<typeof Ionicons>["name"];
export function Icon({
  name,
  size = 22,
  color = colors.ink,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return <Ionicons name={name} size={size} color={color} accessible={false} />;
}
export function Button({
  title,
  onPress,
  icon,
  secondary = false,
  danger = false,
  loading = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  secondary?: boolean;
  danger?: boolean;
  loading?: boolean;
  disabled?: boolean;
}) {
  const foreground = secondary
    ? danger
      ? colors.red
      : colors.ink
    : colors.white;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.button,
        secondary
          ? s.secondary
          : { backgroundColor: danger ? colors.red : colors.ink },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.75 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : icon ? (
        <Icon name={icon} size={19} color={foreground} />
      ) : null}
      <Text style={[s.buttonText, { color: foreground }]}>
        {loading ? "Aguarde…" : title}
      </Text>
    </Pressable>
  );
}
export function IconButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.iconButton,
        disabled && { opacity: 0.3 },
        pressed && { backgroundColor: colors.pale },
      ]}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  );
}
export function Card({
  children,
  style,
}: React.PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Eyebrow({ children }: React.PropsWithChildren) {
  return <Text style={s.eyebrow}>{children}</Text>;
}
export function Heading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={{ gap: 7, marginVertical: 22 }}>
      <Text accessibilityRole="header" style={s.heading}>
        {title}
      </Text>
      {subtitle ? <Text style={s.body}>{subtitle}</Text> : null}
    </View>
  );
}
export function Page({
  children,
  scroll = true,
}: React.PropsWithChildren<{ scroll?: boolean }>) {
  const focused = useIsFocused();
  // Abas mantêm seu estado, mas só a tela ativa deve aparecer na acessibilidade.
  if (!focused) return null;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={s.page}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.pageContent}
        >
          <View style={s.container}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[s.container, { flex: 1, padding: 20 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
export function Brand({ back = false }: { back?: boolean }) {
  return (
    <View style={s.brandRow}>
      <View style={[s.row, { gap: 10 }]}>
        {back ? (
          <IconButton
            icon="arrow-back"
            label="Voltar"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/")
            }
          />
        ) : (
          <View style={s.brandIcon}>
            <Icon name="sunny-outline" color={colors.green} size={24} />
          </View>
        )}
        <Text style={s.brand}>
          clareia<Text style={{ color: "#6E8F57" }}>.</Text>
        </Text>
      </View>
      <View style={s.brandBadge}>
        <Text style={s.brandBadgeText}>UM RESPIRO NO BOLSO</Text>
      </View>
    </View>
  );
}
export function MonthPicker() {
  const { month, setMonth } = useExpenses();
  return (
    <View
      style={[
        s.row,
        { justifyContent: "space-between", marginBottom: 18, gap: 8 },
      ]}
    >
      <View style={[s.row, { gap: 6 }]}>
        <Icon name="calendar-outline" size={18} />
        <Text style={s.month}>{monthLabel(month)}</Text>
      </View>
      <View style={s.row}>
        <IconButton
          label="Mês anterior"
          icon="chevron-back"
          onPress={() => setMonth(shiftMonth(month, -1))}
          disabled={month <= "2000-01"}
        />
        <IconButton
          label="Próximo mês"
          icon="chevron-forward"
          onPress={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= currentMonth()}
        />
      </View>
    </View>
  );
}
export function AlertBox({
  message,
  title = "Algo precisa de atenção",
  onRetry,
}: {
  message: string;
  title?: string;
  onRetry?: () => void;
}) {
  return (
    <View accessibilityRole="alert" style={s.alert}>
      <Icon name="alert-circle-outline" color={colors.red} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ color: colors.red, fontWeight: "700" }}>{title}</Text>
        <Text style={{ color: "#7F3F3F", lineHeight: 21 }}>{message}</Text>
        {onRetry ? (
          <Button title="Tentar novamente" onPress={onRetry} secondary />
        ) : null}
      </View>
    </View>
  );
}
export function ModeBanner() {
  const {
    mode,
    startDemo,
    leaveDemo,
    busy,
    loading,
    error,
    budgetError,
    refresh,
  } = useExpenses();
  return (
    <View style={{ gap: 10, marginBottom: 16 }}>
      {mode === "setup" ? (
        <Card style={{ backgroundColor: colors.pale, gap: 12 }}>
          <View style={[s.row, { gap: 8 }]}>
            <Icon name="cloud-outline" />
            <Text style={s.cardTitle}>Conecte seu Firebase</Text>
          </View>
          <Text style={s.body}>
            Configure a URL no .env para guardar suas despesas no servidor. O
            passo a passo está no README.
          </Text>
          <Button
            title="Explorar demonstração"
            secondary
            icon="play-outline"
            onPress={startDemo}
          />
        </Card>
      ) : null}
      {mode === "demo" ? (
        <View style={s.demoBanner}>
          <View style={{ flex: 1 }}>
            <Text
              style={{ color: colors.ink, fontWeight: "700", fontSize: 12 }}
            >
              DEMONSTRAÇÃO
            </Text>
            <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>
              Dados fictícios. Alterações somem ao sair.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sair da demonstração"
            disabled={busy}
            onPress={leaveDemo}
            style={{ padding: 12 }}
          >
            <Text style={{ fontWeight: "700", color: colors.ink }}>Sair</Text>
          </Pressable>
        </View>
      ) : null}
      {loading ? (
        <View style={[s.row, { gap: 9, padding: 12 }]}>
          <ActivityIndicator color={colors.ink} />
          <Text style={s.body}>Buscando dados no servidor…</Text>
        </View>
      ) : null}
      {error ? (
        <View style={{ gap: 10 }}>
          <AlertBox
            title="Não foi possível atualizar as despesas"
            message={`${error} Se houver dados abaixo, eles são da última consulta.`}
            onRetry={() => void refresh()}
          />
          <Button
            title="Explorar com dados fictícios"
            secondary
            onPress={startDemo}
          />
        </View>
      ) : null}
      {budgetError ? (
        <AlertBox
          title="Orçamento indisponível"
          message={budgetError}
          onRetry={() => void refresh()}
        />
      ) : null}
    </View>
  );
}
export function EmptyState({
  title = "Um começo mais leve.",
  message = "Cadastre sua primeira despesa e acompanhe cada passo.",
  action,
  onAction,
}: {
  title?: string;
  message?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Icon name="leaf-outline" size={30} />
      </View>
      <Text style={s.cardTitle}>{title}</Text>
      <Text style={[s.body, { textAlign: "center", maxWidth: 310 }]}>
        {message}
      </Text>
      {action && onAction ? (
        <Button secondary title={action} onPress={onAction} />
      ) : null}
    </View>
  );
}
export function Field({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: 7 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#86918A"
        {...props}
        style={[
          s.input,
          props.multiline && { minHeight: 94, textAlignVertical: "top" },
          error && { borderColor: colors.red },
          props.style,
        ]}
      />
      {error ? (
        <Text accessibilityRole="alert" style={s.fieldError}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <View
      accessibilityLabel={label}
      style={[s.row, { flexWrap: "wrap", gap: 8 }]}
    >
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="button"
          accessibilityLabel={option.label}
          accessibilityState={{ selected: value === option.value }}
          onPress={() => onChange(option.value)}
          style={[s.chip, value === option.value && s.chipSelected]}
        >
          {option.icon ? (
            <Icon
              name={option.icon}
              size={17}
              color={value === option.value ? colors.white : colors.muted}
            />
          ) : null}
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: value === option.value ? colors.white : colors.muted,
            }}
          >
            {option.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.canvas },
  pageContent: { padding: 20, paddingBottom: 32 },
  container: { width: "100%", maxWidth: 1100, alignSelf: "center" },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingVertical: 8,
  },
  brandIcon: {
    width: 40,
    height: 40,
    backgroundColor: colors.ink,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    fontWeight: "800",
    fontSize: 27,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  brandBadge: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  brandBadgeText: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.9,
  },
  row: { flexDirection: "row", alignItems: "center" },
  card: {
    backgroundColor: colors.white,
    padding: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.line,
  },
  heading: {
    fontSize: 36,
    lineHeight: 41,
    letterSpacing: -1,
    color: colors.ink,
    fontFamily: fonts.serif,
  },
  body: { fontSize: 14, lineHeight: 22, color: colors.muted },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.8,
    color: colors.muted,
  },
  cardTitle: { fontSize: 17, fontWeight: "700", color: colors.ink },
  section: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  link: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
    paddingVertical: 12,
  },
  button: {
    borderRadius: 15,
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  buttonText: { fontSize: 14, fontWeight: "700" },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  month: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  alert: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    backgroundColor: "#FDF0EE",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F0D7D3",
  },
  demoBanner: {
    backgroundColor: "#EDF2E7",
    borderRadius: 14,
    paddingLeft: 14,
    paddingVertical: 5,
    paddingRight: 5,
    flexDirection: "row",
    alignItems: "center",
  },
  empty: { padding: 24, gap: 12, alignItems: "center" },
  emptyIcon: {
    padding: 18,
    borderRadius: 26,
    backgroundColor: colors.pale,
    marginBottom: 2,
  },
  label: { color: colors.ink, fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 14,
    minHeight: 50,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  fieldError: { color: colors.red, fontSize: 12, lineHeight: 18 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
});
