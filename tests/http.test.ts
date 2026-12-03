import { test } from "node:test";
import assert from "node:assert/strict";
import { createApi, isFirebaseUrl } from "../util/http";
import type { ExpenseData } from "../src/domain/expense";
const url = "https://example-default-rtdb.firebaseio.com";
const data: ExpenseData = {
  title: "Almoço de teste",
  amountCents: 3290,
  category: "food",
  date: "2026-01-15",
  payment: "Pix",
  note: "",
  createdAt: "2026-01-15T12:00:00.000Z",
};
function respond(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
const fetcher = (
  handler: (input: string, init: RequestInit) => Promise<Response> | Response,
) => ((input, init) => handler(String(input), init ?? {})) as typeof fetch;
test("aceita somente a URL HTTPS raiz de um Firebase real", () => {
  assert.equal(isFirebaseUrl(url), true);
  assert.equal(
    isFirebaseUrl("https://example.europe-west1.firebasedatabase.app"),
    true,
  );
  for (const value of [
    "http://example.firebaseio.com",
    `${url}/expenses`,
    `${url}?auth=secret`,
    "https://firebaseio.com.evil.org",
    "",
  ])
    assert.equal(isFirebaseUrl(value), false);
});
test("GET transforma null em lista vazia e preserva IDs do Firebase", async () => {
  assert.deepEqual(
    await createApi(
      url,
      fetcher(() => respond(null)),
    ).list(),
    [],
  );
  assert.deepEqual(
    await createApi(
      url,
      fetcher(() => respond({ "-push-id": data })),
    ).list(),
    [{ ...data, id: "-push-id" }],
  );
});
test("POST envia o corpo e só retorna sucesso com o identificador confirmado", async () => {
  const api = createApi(
    url,
    fetcher((requestUrl, init) => {
      assert.equal(requestUrl, `${url}/clareia/expenses.json`);
      assert.equal(init.method, "POST");
      assert.deepEqual(JSON.parse(init.body as string), data);
      return respond({ name: "-new-id" });
    }),
  );
  assert.deepEqual(await api.add(data), { ...data, id: "-new-id" });
  await assert.rejects(
    createApi(
      url,
      fetcher(() => respond({})),
    ).add(data),
    /não confirmou/,
  );
});
test("PATCH e DELETE usam o registro correto e bloqueiam IDs malformados", async () => {
  const calls: string[] = [];
  const api = createApi(
    url,
    fetcher((requestUrl, init) => {
      calls.push(`${init.method} ${requestUrl}`);
      return respond(null);
    }),
  );
  await api.update("-id", data);
  await api.remove("-id");
  assert.deepEqual(calls, [
    `PATCH ${url}/clareia/expenses/-id.json`,
    `DELETE ${url}/clareia/expenses/-id.json`,
  ]);
  await assert.rejects(api.remove("../root"), /inválido/);
});
test("orçamento usa PUT por mês e recusa valores que não são centavos válidos", async () => {
  const api = createApi(
    url,
    fetcher((requestUrl, init) => {
      assert.equal(init.method, "PUT");
      assert.equal(requestUrl, `${url}/clareia/budgets/2026-01.json`);
      assert.equal(init.body, "100000");
      return respond(100000);
    }),
  );
  await api.saveBudget("2026-01", 100000);
  await assert.rejects(api.saveBudget("2026-13", 100000), /válido/);
  await assert.rejects(api.saveBudget("2026-01", 1.5), /válido/);
});
test("rejeita respostas malformadas em vez de ocultar registros silenciosamente", async () => {
  await assert.rejects(
    createApi(
      url,
      fetcher(() => respond({ a: { title: "incompleto" } })),
    ).list(),
    /formato inválido/,
  );
  await assert.rejects(
    createApi(
      url,
      fetcher(() => respond({ "2026-01": "100" })),
    ).budgets(),
    /formato inválido/,
  );
});
test("erros de permissão, servidor e rede têm mensagens acionáveis", async () => {
  await assert.rejects(
    createApi(
      url,
      fetcher(() => respond({}, 401)),
    ).list(),
    /regras/,
  );
  await assert.rejects(
    createApi(
      url,
      fetcher(() => respond({}, 500)),
    ).list(),
    /HTTP 500/,
  );
  await assert.rejects(
    createApi(
      url,
      fetcher(() => Promise.reject(new TypeError("offline"))),
    ).list(),
    /conexão/,
  );
});
test("timeout cancela a requisição e não repete POST automaticamente", async () => {
  let calls = 0;
  const api = createApi(
    url,
    fetcher(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          calls += 1;
          init.signal?.addEventListener("abort", () =>
            reject(new Error("aborted")),
          );
        }),
    ),
    5,
  );
  await assert.rejects(api.add(data), /Atualize o histórico/);
  assert.equal(calls, 1);
});
test("criar outro cliente consulta dados salvos anteriormente no contrato REST", async () => {
  const storage: Record<string, ExpenseData> = {};
  const server = fetcher((_input, init) => {
    if (init.method === "POST") {
      storage.persisted = JSON.parse(init.body as string);
      return respond({ name: "persisted" });
    }
    return respond(storage);
  });
  await createApi(url, server).add(data);
  const reopened = await createApi(url, server).list();
  assert.equal(reopened[0].title, data.title);
  assert.equal(reopened[0].amountCents, 3290);
});
