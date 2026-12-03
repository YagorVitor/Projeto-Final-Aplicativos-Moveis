import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import {
  createApi,
  FIREBASE_URL,
  isConfigured,
  type Budgets,
} from "../../util/http";
import {
  currentMonth,
  sortExpenses,
  type Expense,
  type ExpenseData,
} from "../domain/expense";
import { demoExpenses } from "../data/demo";

type Mode = "firebase" | "demo" | "setup";
type Context = {
  expenses: Expense[];
  budgets: Budgets;
  month: string;
  setMonth: (month: string) => void;
  mode: Mode;
  loading: boolean;
  busy: boolean;
  error: string | null;
  budgetError: string | null;
  refresh: () => Promise<void>;
  startDemo: () => void;
  leaveDemo: () => void;
  add: (data: ExpenseData) => Promise<void>;
  update: (id: string, data: ExpenseData) => Promise<void>;
  remove: (id: string) => Promise<void>;
  saveBudget: (cents: number) => Promise<void>;
  notice: string | null;
  clearNotice: () => void;
};
const ExpensesContext = createContext<Context | null>(null);
const api = createApi(FIREBASE_URL);
export function ExpensesProvider({ children }: React.PropsWithChildren) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budgets>({});
  const [month, setMonth] = useState(currentMonth);
  const [mode, setMode] = useState<Mode>(isConfigured ? "firebase" : "setup");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [budgetError, setBudgetError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const pending = useRef(false);
  const loadingRef = useRef(false);
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    if (mode !== "firebase" || pending.current || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    const version = generation.current;
    const [items, limits] = await Promise.allSettled([
      api.list(),
      api.budgets(),
    ]);
    if (version === generation.current) {
      if (items.status === "fulfilled") {
        setExpenses(items.value);
        setError(null);
      } else
        setError(
          items.reason instanceof Error
            ? items.reason.message
            : "Não foi possível carregar as despesas.",
        );
      if (limits.status === "fulfilled") {
        setBudgets(limits.value);
        setBudgetError(null);
      } else
        setBudgetError(
          limits.reason instanceof Error
            ? limits.reason.message
            : "Não foi possível carregar o orçamento.",
        );
      setLoading(false);
    }
    if (version === generation.current) loadingRef.current = false;
  }, [mode]);
  // Carregar na montagem e ao trocar de modo sincroniza o estado com o servidor.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- inicia a consulta externa ao montar
    void refresh();
  }, [refresh]);
  useEffect(() => {
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => listener.remove();
  }, [refresh]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  const changeMode = (nextMode: Mode) => {
    if (pending.current) return;
    generation.current += 1;
    loadingRef.current = false;
    setMode(nextMode);
    setError(null);
    setBudgetError(null);
    setNotice(null);
    setLoading(false);
    setExpenses(nextMode === "demo" ? demoExpenses() : []);
    setBudgets(nextMode === "demo" ? { [currentMonth()]: 120000 } : {});
    setMonth(currentMonth());
  };
  async function mutate(action: () => Promise<void>, message: string) {
    if (mode === "setup")
      throw new Error(
        "Configure o Firebase ou abra a demonstração para continuar.",
      );
    if (pending.current || loadingRef.current)
      throw new Error("Aguarde a operação atual terminar.");
    pending.current = true;
    setBusy(true);
    try {
      await action();
      setNotice(
        mode === "demo" ? `${message} Apenas nesta demonstração.` : message,
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const value: Context = {
    expenses,
    budgets,
    month,
    setMonth,
    mode,
    loading,
    busy,
    error,
    budgetError,
    refresh,
    notice,
    clearNotice: () => setNotice(null),
    startDemo: () => changeMode("demo"),
    leaveDemo: () => changeMode(isConfigured ? "firebase" : "setup"),
    add: (data) =>
      mutate(async () => {
        const expense =
          mode === "firebase"
            ? await api.add(data)
            : { ...data, id: `demo-${Date.now()}` };
        setExpenses((previous) => sortExpenses([expense, ...previous]));
        setMonth(data.date.slice(0, 7));
      }, "Despesa salva."),
    update: (id, data) =>
      mutate(async () => {
        if (mode === "firebase") await api.update(id, data);
        setExpenses((previous) =>
          sortExpenses(
            previous.map((expense) =>
              expense.id === id ? { ...data, id } : expense,
            ),
          ),
        );
        setMonth(data.date.slice(0, 7));
      }, "Despesa atualizada."),
    remove: (id) =>
      mutate(async () => {
        if (mode === "firebase") await api.remove(id);
        setExpenses((previous) =>
          previous.filter((expense) => expense.id !== id),
        );
      }, "Despesa excluída."),
    saveBudget: (cents) =>
      mutate(async () => {
        if (mode === "firebase") await api.saveBudget(month, cents);
        setBudgets((previous) => ({ ...previous, [month]: cents }));
        setBudgetError(null);
      }, "Orçamento salvo."),
  };
  return (
    <ExpensesContext.Provider value={value}>
      {children}
    </ExpensesContext.Provider>
  );
}
export function useExpenses() {
  const context = useContext(ExpensesContext);
  if (!context)
    throw new Error("useExpenses deve estar dentro de ExpensesProvider.");
  return context;
}
