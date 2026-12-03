# Clareia ☀

Um controle de despesas para quem quer entender o mês com mais leveza. Projeto final de React Native: opção B, app de controle.

React Native · Expo SDK 58 · TypeScript · Firebase Realtime Database

## Telas

Capturas reais do aplicativo executando na versão web, em tamanho de celular, com **dados fictícios no modo demonstração**. Não são montagens nem comprovam gravação no Firebase.

<p align="center">
  <img src="docs/screenshots/01-visao-geral.jpg" width="250" alt="Visão geral com total mensal, despesas e orçamento" />
  <img src="docs/screenshots/02-cadastro.jpg" width="250" alt="Cadastro com valor, descrição, categoria e data" />
  <img src="docs/screenshots/03-orcamento.jpg" width="250" alt="Orçamento mensal com limite e saldo disponível" />
</p>

- **Visão geral:** total do mês, média por despesa, gráfico por categoria e últimos registros.
- **Despesas:** histórico em FlatList, busca sem diferenciar acentos e filtros por categoria.
- **Nova despesa / edição:** formulário com validação na interface.
- **Detalhe:** consulta, edição e exclusão com confirmação.
- **Orçamento:** limite separado por mês, progresso e distribuição dos gastos.
- **Sobre:** guia de uso e explicação sobre os dados.

## Como rodar

Pré-requisitos: Node.js **22.22 ou superior**, npm e Expo Go compatível com **SDK 58**. Para usar no celular, computador e telefone precisam estar na mesma rede Wi-Fi. Consulte a [versão do Expo Go](https://expo.dev/go).

1. Clone o repositório no terminal:

   ```bash
   git clone https://github.com/YagorVitor/Projeto-Final-Aplicativos-Moveis.git
   cd Projeto-Final-Aplicativos-Moveis
   npm install
   ```

   Para instalar exatamente as versões do lockfile, use `npm ci` no lugar de `npm install`.

2. Copie `.env.example` para `.env`:

   ```bash
   # macOS / Linux / Git Bash
   cp .env.example .env
   ```

   ```powershell
   # PowerShell no Windows
   Copy-Item .env.example .env
   ```

3. O exemplo já contém a URL do banco acadêmico fornecido pelo autor:

   ```dotenv
   EXPO_PUBLIC_FIREBASE_DATABASE_URL=https://projetofinal-aplicativosmoveis-default-rtdb.firebaseio.com
   ```

   Para usar seu próprio projeto, substitua pela URL **raiz do Realtime Database**, sem `.json`, sem caminho e sem barra final. `util/http.ts` lê essa variável; não é preciso mudar código. Não use a URL do console nem o ID de um Firestore. A variável é pública no aplicativo e não deve conter tokens ou segredos.

4. Confira as regras do Firebase conforme a seção abaixo e inicie:

   ```bash
   npm start
   ```

   Abra o Expo Go e leia o QR code do terminal. No iPhone, também é possível usar a câmera. Para conferir no navegador:

   ```bash
   npm run web
   ```

   Se mudar `.env`, pare o Expo e execute `npm start -- --clear`. Se a rede impedir o telefone de encontrar o computador, confira o firewall ou tente `npx expo start --tunnel` (pode solicitar a instalação da ferramenta de túnel).

### Firebase e regras de acesso

O app usa a **API REST**, com `fetch`, sem SDK do Firebase e sem login. O banco acadêmico é compartilhado: qualquer pessoa com acesso às regras de demonstração pode ler e alterar os registros. Use **somente dados inventados**.

Para configurar um projeto novo:

1. Abra o [Console do Firebase](https://console.firebase.google.com/), selecione/crie o projeto e abra **Build → Realtime Database**.
2. Crie o banco, copie sua URL e coloque-a no `.env`.
3. Em **Regras**, revise o arquivo `database.rules.example.json`. Ele permite leitura dos nós de despesas/orçamentos e escrita de registros individuais somente dentro de `/clareia`, exige campos válidos e mantém o restante fechado.
4. Publique essas regras **apenas se aceitar acesso público temporário a dados fictícios**. O exemplo vence em **10/12/2026 às 00h de Brasília** (até o fim de 09/12). Não substitua regras de um banco que já guarda dados de outro sistema; use um projeto acadêmico dedicado.
5. Após o vencimento, o banco negará o acesso. Escolha uma nova validade conscientemente e altere o mesmo timestamp de expiração nas quatro permissões do exemplo. Para uso real, implemente autenticação e regras por usuário.

O app não publica regras automaticamente nem contém credenciais administrativas. Regras fechadas/expiradas produzem um aviso na tela e a ação **Tentar novamente**. É possível explorar a demonstração pela mensagem de erro. Sem uma URL configurada, a tela inicial também oferece essa opção.

**Modo demonstração:** sete registros fictícios para conhecer as telas, sem requisições ao banco durante esse modo. As alterações existem apenas naquela sessão e somem ao sair/recarregar. Ele não atende ao requisito de persistência em servidor; use o modo Firebase para a avaliação desse item.

## O que dá para fazer no app

- Cadastrar uma despesa com nome, valor, categoria, data, pagamento e observação opcional.
- Validar nome, valor positivo, quantidade de casas decimais, data real e ausência de datas futuras.
- Consultar, editar e excluir registros com confirmação antes da exclusão.
- Consultar meses anteriores e o total correspondente, sem misturar períodos.
- Buscar por nome, categoria e observação, ignorando acentos e maiúsculas.
- Filtrar seis categorias: alimentação, transporte, casa, lazer, saúde e outros.
- Acompanhar o total mensal, a média por despesa e a distribuição por categoria.
- Criar/atualizar um orçamento para cada mês, com aviso visual de ultrapassagem.
- Abrir a lista de uma categoria diretamente pelo orçamento.
- Atualizar a lista pelo botão ou pelo gesto de puxar para atualizar no celular.
- Ver carregamento, mensagens de erro, tentativas novamente e confirmação de alterações.
- Receber resposta tátil ao salvar em dispositivos compatíveis.

## Como os dados são guardados

A fonte persistente é o **Firebase Realtime Database por HTTP**. Ao iniciar o app, o Context consulta despesas e orçamentos em paralelo. Ele também atualiza os dados quando o aplicativo volta ao primeiro plano. Enquanto aberto, as telas usam o mesmo estado compartilhado; alterações confirmadas atualizam todas elas.

| Operação                 | Método e caminho relativo à URL do banco |
| ------------------------ | ---------------------------------------- |
| Carregar despesas        | `GET /clareia/expenses.json`             |
| Cadastrar despesa        | `POST /clareia/expenses.json`            |
| Editar despesa           | `PATCH /clareia/expenses/{id}.json`      |
| Excluir despesa          | `DELETE /clareia/expenses/{id}.json`     |
| Carregar orçamentos      | `GET /clareia/budgets.json`              |
| Definir limite de um mês | `PUT /clareia/budgets/2026-12.json`      |

Exemplo de uma despesa:

```json
{
  "title": "Almoço depois da aula",
  "amountCents": 3290,
  "category": "food",
  "date": "2026-12-02",
  "payment": "Pix",
  "note": "Exemplo fictício",
  "createdAt": "2026-12-02T13:00:00.000Z"
}
```

O `POST` retorna um identificador do Firebase, usado para consultar o detalhe, editar e excluir. Guardamos valores em **centavos inteiros** para evitar somas com erros de ponto flutuante. As datas das despesas são datas de calendário locais (`AAAA-MM-DD`); o horário de criação é um instante ISO UTC.

O formulário só fecha após a confirmação do servidor. Erros de gravação mantêm o que foi digitado. Há timeout de 12 segundos e bloqueio de envio simultâneo. Um POST não é repetido automaticamente: se a resposta se perder depois de o servidor gravar, atualize o histórico antes de tentar de novo. O orçamento também só muda depois da confirmação do PUT. Respostas malformadas mostram erro em vez de esconder registros inválidos.

Não há cache persistente nem fila offline. Fechar o app não apaga o Firebase; a abertura seguinte faz um novo GET. Dados já carregados podem continuar na tela após uma falha de atualização, com aviso de que pertencem à última consulta.

## Requisitos do trabalho

| Requisito                                  | Implementação                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| Pelo menos duas telas e navegação          | Quatro abas e telas de formulário/detalhe; Expo Router com Tabs e Stack     |
| Lista a partir do estado com FlatList      | Histórico e últimos registros no painel                                     |
| Formulário validado com aviso na interface | React Hook Form + Zod, mensagens abaixo dos campos                          |
| Estado compartilhado                       | `ExpensesProvider` / Context                                                |
| Firebase: POST ao salvar, GET ao abrir     | `util/http.ts` e `src/context/ExpensesContext.tsx`                          |
| Carregando e erro na tela                  | `ModeBanner`, `AlertBox`, botões de nova tentativa e de envio com espera    |
| README e .gitignore                        | Este arquivo; `node_modules/`, `.expo/`, `.env` e saídas de build ignorados |

## Bibliotecas e organização

| Biblioteca                                      | Uso                                                              |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| Expo 58 + React Native 0.88                     | Aplicativo para Android, iOS e web                               |
| Expo Router                                     | Rotas por arquivos, pilha e abas                                 |
| React Hook Form + Zod                           | Formulários, validação de entrada e de respostas HTTP            |
| react-native-svg                                | Gráfico circular com legenda textual                             |
| expo-linear-gradient                            | Cartão do resumo                                                 |
| Ionicons                                        | Ícones com importação direta para evitar fontes sem uso          |
| react-native-safe-area-context                  | Áreas seguras, inclusive barra inferior                          |
| expo-haptics                                    | Confirmação tátil sem tornar o salvamento dependente da vibração |
| TypeScript, ESLint, Prettier e Node Test Runner | Tipos, revisão estática, formatação e testes                     |

```text
src/app/                 rotas e telas
src/components/          componentes reutilizáveis e tema
src/context/             estado compartilhado e coordenação das operações
src/domain/              validações, dinheiro, calendário, filtros e totais
src/data/demo.ts         dados fictícios isolados do Firebase
util/http.ts             cliente REST com timeout e tratamento de erros
tests/                   testes das regras de negócio e contrato HTTP
docs/screenshots/        capturas reais da versão web
```

A navegação usa APIs do próprio Expo Router do SDK 58, que incorpora sua implementação de navegação. As telas inativas não expõem seus controles à acessibilidade. Botões têm rótulos, controles de progresso têm valores e categorias não dependem apenas das cores.

A identidade usa verde escuro, lima e tons claros, tipografia do sistema com títulos em serifa, ícone de sol próprio e layout adaptado a celular/tablet. No computador, o painel aproveita duas colunas.

## Verificação

```bash
npm run check           # lint + tipos + formatação + testes
npm run export:android  # gera bundle Android; não é um APK
npm run export:web      # gera a versão web em dist/
npx expo-doctor         # diagnóstico de configuração/dependências
```

Os testes automatizados cobrem 16 casos: dinheiro em centavos, calendário, datas futuras, totais mensais, busca, payloads/métodos REST, respostas inválidas, permissão negada, rede e timeout. Os testes HTTP usam um servidor simulado por injeção de `fetch`; não fazem gravações no banco real. O fluxo de interface foi exercitado no navegador: validação, cadastro, consulta, busca, edição, cancelamento/confirmação de exclusão e orçamento.

O workflow em `.github/workflows/quality.yml` repete as verificações em push e pull request. Ele não publica nem altera o Firebase.

### Conferência manual da persistência

Com regras válidas e usando dados fictícios:

1. No modo Firebase, cadastre `Teste de persistência`, valor `12,34`.
2. Espere a confirmação, feche completamente o app e abra novamente.
3. Confira se o mesmo registro e o total aparecem após o carregamento.
4. Edite o valor para `15,00`, reabra e confira a atualização.
5. Exclua somente seu registro de teste, confirme e reabra para verificar a remoção.

### Estado da entrega

- Implementação, testes, configurações e capturas de tela neste repositório, com código na raiz.
- **Firebase verificado em 03/12/2026:** GET, POST, releitura com um novo cliente, PATCH, DELETE e PUT de orçamento passaram no banco real. Os registros fictícios temporários do teste foram removidos. As regras públicas de demonstração continuam sujeitas ao vencimento informado acima.
- Os commits representam etapas reais de desenvolvimento, com as datas atuais. O desenvolvimento começou em 02/12 e a integração/publicação foi concluída em 03/12/2026. Isso não equivale à exigência de **cinco commits em dias diferentes**, que não pode ser atendida retroativamente.
- A execução no Expo Go em um aparelho físico ainda precisa ser conferida. Exportar o bundle verifica a compilação, mas não substitui esse teste.
- O prazo indicado no enunciado era 01/12/2026. A postagem no Moodle e a aceitação da entrega não foram realizadas por este projeto.

## O que eu faria com mais tempo

- Firebase Authentication e isolamento dos dados de cada usuário.
- Regras permanentes e testes no emulador do Firebase.
- Sincronização offline com controle de conflitos e idempotência no cadastro.
- Exportação CSV, despesas recorrentes e orçamentos por categoria.
- Testes em aparelhos Android e iOS com diferentes tamanhos de fonte.
- Proteção de rascunhos ao sair do formulário.

## Autores

**Yagor Santos — 3º ano, IFSP Campus Araraquara.**

**Onde usei IA:** usei Codex no desenvolvimento da estrutura, interface, integração HTTP com Firebase, testes e documentação. A revisão e a compreensão do código fazem parte da apresentação do projeto.

Para estudar e explicar o código: comece por `src/domain/expense.ts`, acompanhe as operações de `util/http.ts`, veja como `ExpensesContext.tsx` compartilha o estado e então leia o formulário em `src/app/expense/new.tsx`. POST cria, GET consulta, PATCH edita, DELETE remove e PUT define o limite de um mês.

Referências: [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [Expo Router](https://docs.expo.dev/versions/v58.0.0/sdk/router/), [gravação com Firebase REST](https://firebase.google.com/docs/database/rest/save-data), [leitura com Firebase REST](https://firebase.google.com/docs/database/rest/retrieve-data).
