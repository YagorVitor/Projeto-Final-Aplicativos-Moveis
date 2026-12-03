import { z } from "zod";
import {
  expenseDataSchema,
  type Expense,
  type ExpenseData,
  sortExpenses,
} from "../src/domain/expense";

export const FIREBASE_URL = (
  process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ?? ""
)
  .trim()
  .replace(/\/+$/, "");
export const isFirebaseUrl = (url: string) =>
  /^https:\/\/[a-z0-9-]+\.(?:firebaseio\.com|(?:[a-z0-9-]+\.)?firebasedatabase\.app)$/.test(
    url,
  );
export const isConfigured = isFirebaseUrl(FIREBASE_URL);
export class HttpError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}
const recordSchema = z.record(z.string(), expenseDataSchema).nullable();
const budgetSchema = z
  .record(
    z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    z.number().int().positive().max(99999999),
  )
  .nullable();
export type Budgets = Record<string, number>;
export type ExpenseApi = ReturnType<typeof createApi>;

// O argumento fetcher permite verificar o contrato HTTP sem acessar dados reais.
export function createApi(
  baseUrl: string,
  fetcher: typeof fetch = fetch,
  timeoutMs = 12000,
) {
  async function request(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<unknown> {
    if (!isFirebaseUrl(baseUrl))
      throw new HttpError(
        "Configure a URL do Firebase Realtime Database no arquivo .env e reinicie o Expo.",
      );
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetcher(`${baseUrl}/clareia/${path}.json`, {
        method,
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403)
          throw new HttpError(
            "O Firebase recusou o acesso. Confira as regras e a validade do banco de demonstração.",
            response.status,
          );
        if (response.status === 404)
          throw new HttpError(
            "Banco não encontrado. Confira a URL do Realtime Database.",
            404,
          );
        throw new HttpError(
          `O servidor não conseguiu concluir a operação (HTTP ${response.status}). Tente novamente.`,
          response.status,
        );
      }
      return await response.json();
    } catch (error) {
      if (error instanceof HttpError) throw error;
      if (controller.signal.aborted)
        throw new HttpError(
          "O servidor demorou para responder. Atualize o histórico antes de tentar salvar novamente.",
        );
      throw new HttpError(
        "Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.",
      );
    } finally {
      clearTimeout(timeout);
    }
  }
  const validId = (id: string) => {
    if (!/^[a-zA-Z0-9_-]+$/.test(id))
      throw new HttpError("Identificador de despesa inválido.");
    return id;
  };
  return {
    async list(): Promise<Expense[]> {
      const parsed = recordSchema.safeParse(await request("GET", "expenses"));
      if (!parsed.success)
        throw new HttpError(
          "Há despesas com formato inválido no banco. Os dados não foram alterados.",
        );
      return sortExpenses(
        Object.entries(parsed.data ?? {}).map(([id, data]) => ({
          ...data,
          id: validId(id),
        })),
      );
    },
    async add(data: ExpenseData): Promise<Expense> {
      const valid = expenseDataSchema.parse(data);
      const result = z
        .object({ name: z.string().regex(/^[a-zA-Z0-9_-]+$/) })
        .safeParse(await request("POST", "expenses", valid));
      if (!result.success)
        throw new HttpError(
          "O servidor não confirmou o identificador. Atualize o histórico antes de repetir.",
        );
      return { ...valid, id: result.data.name };
    },
    async update(id: string, data: ExpenseData): Promise<void> {
      await request(
        "PATCH",
        `expenses/${validId(id)}`,
        expenseDataSchema.parse(data),
      );
    },
    async remove(id: string): Promise<void> {
      await request("DELETE", `expenses/${validId(id)}`);
    },
    async budgets(): Promise<Budgets> {
      const result = budgetSchema.safeParse(await request("GET", "budgets"));
      if (!result.success)
        throw new HttpError("O orçamento no banco tem um formato inválido.");
      return result.data ?? {};
    },
    async saveBudget(month: string, cents: number): Promise<void> {
      if (
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
        !Number.isSafeInteger(cents) ||
        cents <= 0 ||
        cents > 99999999
      )
        throw new HttpError("Informe um orçamento válido.");
      await request("PUT", `budgets/${month}`, cents);
    },
  };
}
