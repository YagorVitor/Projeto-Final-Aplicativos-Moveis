import { test } from "node:test";
import assert from "node:assert/strict";
import {
  categoryTotals,
  filterExpenses,
  formSchema,
  isValidDate,
  monthExpenses,
  parseMoney,
  shiftMonth,
  totalExpenses,
  type Expense,
} from "../src/domain/expense";
const sample: Expense = {
  id: "a",
  title: "Café",
  amountCents: 1010,
  category: "food",
  date: "2026-01-15",
  payment: "Pix",
  note: "",
  createdAt: "2026-01-15T12:00:00.000Z",
};
test("quantias brasileiras são convertidas em centavos sem erros de ponto flutuante", () => {
  for (const [value, expected] of [
    ["0,01", 1],
    ["10,10", 1010],
    ["1.234,56", 123456],
    ["1234.56", 123456],
    ["1.200", 120000],
    ["10", 1000],
    ["999.999,99", 99999999],
  ] as const)
    assert.equal(parseMoney(value), expected, value);
});
test("rejeita zero, negativos, notação científica, agrupamentos e decimais inválidos", () => {
  for (const value of [
    "",
    "0",
    "-1",
    "1e3",
    "abc",
    "10,001",
    "1.0000",
    "1,234.56",
    "1.2.3",
    "1000000",
  ])
    assert.equal(parseMoney(value), null, value);
});
test("valida calendário real e anos bissextos", () => {
  assert.equal(isValidDate("2024-02-29"), true);
  for (const date of [
    "2026-02-29",
    "2026-04-31",
    "2026-13-01",
    "2026-00-01",
    "2026-2-01",
  ])
    assert.equal(isValidDate(date), false);
});
test("formulário recusa nome curto, valor inválido e data futura", () => {
  const valid = {
    title: "Almoço",
    amount: "32,90",
    category: "food",
    date: "15/01/2026",
    payment: "Pix",
    note: "",
  };
  assert.equal(formSchema.safeParse(valid).success, true);
  for (const patch of [
    { title: " " },
    { amount: "0" },
    { date: "31/02/2026" },
    { date: "01/01/2999" },
    { category: "invalid" },
  ])
    assert.equal(formSchema.safeParse({ ...valid, ...patch }).success, false);
});
test("meses mudam corretamente nas viradas de ano", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
});
test("totais são exatos e não incluem despesas de outro mês", () => {
  const items = [
    sample,
    { ...sample, id: "b", amountCents: 2020 },
    { ...sample, id: "c", date: "2026-02-01", amountCents: 5000 },
  ];
  assert.equal(totalExpenses(monthExpenses(items, "2026-01")), 3030);
  assert.equal(categoryTotals(items)[0].total, 8030);
});
test("busca ignora acentos e combina categoria sem alterar a lista", () => {
  const items = [
    sample,
    { ...sample, id: "b", title: "Ônibus", category: "transport" as const },
  ];
  assert.deepEqual(filterExpenses(items, "CAFE", "all"), [sample]);
  assert.equal(filterExpenses(items, "onibus", "food").length, 0);
  assert.equal(filterExpenses(items, "onibus", "transport").length, 1);
  assert.equal(items.length, 2);
});
