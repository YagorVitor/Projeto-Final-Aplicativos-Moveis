import { z } from "zod";

export const CATEGORIES = [
  {
    id: "food",
    label: "Alimentação",
    icon: "restaurant-outline",
    color: "#9B492D",
    background: "#FAEDE3",
  },
  {
    id: "transport",
    label: "Transporte",
    icon: "bus-outline",
    color: "#4265A0",
    background: "#EAF0FA",
  },
  {
    id: "home",
    label: "Casa",
    icon: "home-outline",
    color: "#806335",
    background: "#F5EFDF",
  },
  {
    id: "leisure",
    label: "Lazer",
    icon: "headset-outline",
    color: "#7C56A1",
    background: "#F0EAF8",
  },
  {
    id: "health",
    label: "Saúde",
    icon: "heart-outline",
    color: "#A04666",
    background: "#F9EAF0",
  },
  {
    id: "other",
    label: "Outros",
    icon: "grid-outline",
    color: "#42675C",
    background: "#E8F1EA",
  },
] as const;
export const PAYMENTS = ["Pix", "Débito", "Crédito", "Dinheiro"] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export const categoryIds = CATEGORIES.map((category) => category.id) as [
  CategoryId,
  ...CategoryId[],
];
export const categoryFor = (id: CategoryId) =>
  CATEGORIES.find((category) => category.id === id)!;
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const currentMonth = () => today().slice(0, 7);
export const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return (
    year >= 2000 &&
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
};
export const inputDate = (iso: string) => iso.split("-").reverse().join("/");
export const isoDate = (input: string) => input.split("/").reverse().join("-");
export const shiftMonth = (month: string, offset: number) => {
  const [year, index] = month.split("-").map(Number);
  const d = new Date(year, index - 1 + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export const monthLabel = (month: string) => {
  const [year, index] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, index - 1, 1));
};
export const money = (cents: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    cents / 100,
  );
// Nunca fazemos somas com valores decimais: toda quantia é armazenada em centavos.
export function parseMoney(input: string): number | null {
  const value = input.trim();
  const brazilian = /^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/;
  const decimal = /^\d+(?:\.\d{1,2})?$/;
  if (!brazilian.test(value) && !decimal.test(value)) return null;
  const normalized =
    value.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(value)
      ? value.replace(/\./g, "").replace(",", ".")
      : value;
  const [integer, fraction = ""] = normalized.split(".");
  const cents = Number(integer) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 && cents <= 99999999
    ? cents
    : null;
}
export const moneyInput = (cents: number) =>
  (cents / 100).toFixed(2).replace(".", ",");
export const expenseDataSchema = z.object({
  title: z.string().trim().min(2).max(70),
  amountCents: z.number().int().positive().max(99999999),
  category: z.enum(categoryIds),
  date: z.string().refine(isValidDate),
  payment: z.enum(PAYMENTS),
  note: z.string().trim().max(240).default(""),
  createdAt: z.string().datetime(),
});
export type ExpenseData = z.infer<typeof expenseDataSchema>;
export type Expense = ExpenseData & { id: string };
export const formSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Dê um nome com pelo menos 2 caracteres.")
    .max(70, "Use até 70 caracteres."),
  amount: z
    .string()
    .refine(
      (value) => parseMoney(value) !== null,
      "Informe um valor entre R$ 0,01 e R$ 999.999,99. Ex.: 32,90.",
    ),
  category: z.enum(categoryIds, { error: "Escolha uma categoria." }),
  date: z
    .string()
    .refine(
      (value) =>
        /^\d{2}\/\d{2}\/\d{4}$/.test(value) && isValidDate(isoDate(value)),
      "Use uma data válida: DD/MM/AAAA.",
    )
    .refine(
      (value) => isoDate(value) <= today(),
      "A data não pode estar no futuro.",
    ),
  payment: z.enum(PAYMENTS),
  note: z.string().trim().max(240, "Use até 240 caracteres."),
});
export type ExpenseForm = z.infer<typeof formSchema>;
export const sortExpenses = (expenses: Expense[]) =>
  [...expenses].sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
export const monthExpenses = (expenses: Expense[], month: string) =>
  sortExpenses(expenses.filter((e) => e.date.startsWith(month)));
export const totalExpenses = (expenses: Expense[]) =>
  expenses.reduce((total, e) => total + e.amountCents, 0);
export const categoryTotals = (expenses: Expense[]) =>
  CATEGORIES.map((category) => ({
    ...category,
    total: totalExpenses(expenses.filter((e) => e.category === category.id)),
  })).sort((a, b) => b.total - a.total);
export const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const filterExpenses = (
  expenses: Expense[],
  query: string,
  category: CategoryId | "all",
) =>
  expenses.filter(
    (e) =>
      (category === "all" || e.category === category) &&
      normalizeSearch(
        `${e.title} ${e.note} ${categoryFor(e.category).label}`,
      ).includes(normalizeSearch(query.trim())),
  );
