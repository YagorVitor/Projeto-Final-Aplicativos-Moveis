import { currentMonth, today, type Expense } from "../domain/expense";

export const demoExpenses = (): Expense[] => {
  const month = currentMonth();
  const day = Number(today().slice(-2));
  return [
    ["Café & uma pausa", 1850, "food", "Pix", 0],
    ["Mercado da semana", 18640, "food", "Débito", 0],
    ["Ônibus para a faculdade", 500, "transport", "Dinheiro", 0],
    ["Cinema com amigos", 4200, "leisure", "Crédito", 1],
    ["Internet de casa", 9990, "home", "Pix", 1],
    ["Almoço no intervalo", 2890, "food", "Pix", 1],
    ["Farmácia", 3470, "health", "Débito", 1],
  ].map(
    ([title, amountCents, category, payment, offset], index) =>
      ({
        id: `demo-${index}`,
        title,
        amountCents,
        category,
        payment,
        date: `${month}-${String(Math.max(1, day - Number(offset))).padStart(2, "0")}`,
        note: index === 0 ? "Um respiro no meio da rotina." : "",
        createdAt: new Date(Date.now() - index * 60000).toISOString(),
      }) as Expense,
  );
};
