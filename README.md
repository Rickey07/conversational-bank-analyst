# Conversational Bank Analyst

Ask business questions about a sample Indian bank in plain English, for example *"Which branch has the highest credit volume?"*. You get the answer back as **text, a KPI card, a table, a bar chart or a line chart**. Every answer can be copied: the text, the data (pastes into Excel), or the chart (as an image).

The AI never writes SQL. It produces a small JSON **query plan**. The server checks the plan against an allowlist and then builds one safe, read-only `SELECT` from it.

---

## Quick start

Requires **Node.js 20.19+** (developed on Node 24).

```bash
npm install            # installs client, server and scripts (npm workspaces)
cp .env.example .env   # then set QUESTION_KEY_SECRET and VITE_QUESTION_KEY_SECRET to the same long random value
npm run seed           # creates database/bank.sqlite with sample data
npm run dev            # API on http://localhost:4000, UI on http://localhost:5173
```

Open **http://localhost:5173**.

| Command | What it does |
|---|---|
| `npm run dev` | Runs server and client together |
| `npm run seed` | Rebuilds the SQLite database (same data every time) |
| `npm test` | Runs server and client tests (Vitest) |
| `npm run eval:prompts` | Runs the prompt regression suite against the AI provider in `CURRENT_MODEL` |
| `npm run typecheck` | Type-checks all workspaces |
| `npm run lint` | ESLint |
| `npm run build` | Production build of server and client |

### Switching the AI provider

The app runs with a **mocked LLM** by default, so no API key is needed. To use a real model, change two lines in `.env` and restart the server:

```env
CURRENT_MODEL=CLAUDE          # MOCK | GEMINI | CLAUDE | OPENAI
CLAUDE_API_KEY=your-key-here  # the key for the provider you picked
```

Model names are also set in `.env` (`GEMINI_MODEL`, `CLAUDE_MODEL`, `OPENAI_MODEL`). If the selected provider has no key, the server refuses to start and tells you which variable is missing.

### Adding your own AI model? Regression-test the prompt first

All prompts sent to real AI models live in one folder, **`server/src/prompts/`**, with a version on each prompt. A prompt is only considered ready once it passes the regression suite.

```
server/src/prompts/
├── query-planner.prompt.ts      the system prompt + PROMPT_VERSION
└── regression/
    ├── cases.ts                 golden questions and what a correct plan must contain
    ├── evaluate.ts              scores a plan; it must also pass validation, the SQL builder and a read-only run
    ├── run.ts                   CLI behind `npm run eval:prompts`
    └── reports/<provider>.latest.json   last result per provider (prompt version, model, pass rate)
```

Each case checks **structure**, not exact JSON: the right table and join, group-by columns, filters and chart type, plus "unsupported" for off-topic questions and prompt-injection attempts. A plan that looks right but doesn't execute safely still fails.

**Workflow when you add a model or change the prompt:**

1. Add the provider (one factory in `services/llm/provider.registry.ts`, plus its env vars), or edit `query-planner.prompt.ts`.
2. If you changed the prompt, bump `PROMPT_VERSION`: major for a change to the output format, minor for new rules or examples, patch for wording.
3. Set `CURRENT_MODEL` and the API key in `.env`, then run `npm run eval:prompts`.
4. Ship only if it passes. The threshold defaults to 100%; you can relax it with, for example, `PROMPT_EVAL_MIN_PASS_RATE=0.9`. Commit the updated report in `reports/` with the change, so reviewers can see the before and after.
5. Every bug a real model produces becomes a new case in `cases.ts`, so it can't come back.

Cases marked `mock: true` also run on every `npm test` against the mocked LLM, so the suite itself is always tested in CI without API keys.

---

## Project structure

```
client/    React 19 + Vite + TypeScript + Tailwind + Recharts (the UI)
server/    Node + Express 5 + TypeScript (the REST API)
scripts/   Database schema (sql/schema.sql) and the seed script
database/  The generated SQLite file (git-ignored)
```

**Server (`server/src`)** uses a functional style with no classes:
`routes → controllers → services → repository`, plus `middlewares/`, `lib/` (helpers, SQL builder, validation), `data/` (constants, schema catalog, mocked answers), `config/` (env and LLM configuration), `prompts/` (versioned LLM prompts and their regression suite) and `types/`.

**Client (`client/src`):** `components/Home/*` (the main page and its parts), `components/common/*` (shared buttons and messages), `data/` (all constants and config), `lib/` (small helpers), `hooks/`, `context/` (chat state), `api/`.

---

## Architecture

```
 UI ──POST /api/v1/query { question, encryptedQuestionKey? }──▶ Express
                                                                  │ helmet, CORS, rate limit, zod validation
                                                                  ▼
                       ┌───────── planner ─────────┐
   suggested question: │ decrypt key → mocked plan │   free text: active LLM provider
                       └─────────────┬─────────────┘   (MOCK | GEMINI | CLAUDE | OPENAI)
                                     ▼
                     QuerySpec JSON  {table, join, metrics, dimensions, filters, orderBy, limit, visualization}
                                     ▼
              zod shape check → catalog allowlist check → SQL builder (parameterised SELECT)
                                     ▼
                     SQLite opened READ-ONLY (+ query_only pragma + SELECT-only guard)
                                     ▼
       { success, data: { answer, visualization, columns, rows, meta }, code }  ──▶ UI renders by visualization type
```

- **One response shape everywhere:** `{ "success": boolean, "data": ..., "code": <HTTP status> }`. Errors use the same shape, with `data` holding `{ message, errorCode, requestId, details? }`.
- **Endpoints:** `GET /api/v1/health` and `POST /api/v1/query`.
- **Config-driven UI:** the server says which visualization to use. The client looks it up in `data/answer-views.ts` (which copy buttons to show, and whether there is a data toggle) and in `answer.registry.ts` (which component to render).
- **State:** the only stored state is a list of chat messages (React context plus `useReducer`). Flags such as "is asking" are derived from that list. The React Compiler handles memoisation, so there are no manual `useMemo` or `useCallback` calls.

### Data

| Table | Rows | Contents |
|---|---|---|
| `branches` | 8 | Name, city, state, region |
| `customers` | 150 | Segment, age, KYC status, home branch |
| `transactions` | 1,500 | 12 months; UPI, NEFT, IMPS, ATM, POS and branch; amounts in INR |
| `applications` | 300 | Onboarding applications for 5 products; status and risk score |

Allowed joins: `transactions` or `applications` → `branches` / `customers`, and `customers` → `branches`.

---

## Assumptions

- All data is synthetic, and all amounts are in **INR**.
- "Volume" means the sum of **successful** transactions.
- Each question is answered on its own; there are no follow-up questions with memory.
- The mocked LLM matches keywords. Anything it cannot match gets a friendly "I can't answer that" (HTTP 422).

## What's done

- A chat UI with suggested questions, free-text input, and Enter to send.
- Text, KPI, table, bar and line chart answers. Every chart has a "Show data" table.
- Copy buttons for the answer, the data (tab-separated) and the chart (PNG).
- An LLM pipeline with pluggable providers (Mock, Gemini, Claude, OpenAI), chosen through `.env`.
- A safe query path:
  - The AI output is a JSON plan, never SQL.
  - Every table, column, join, operator and categorical value is checked against an allowlist.
  - All values are bound parameters.
  - The row limit is capped.
  - The database connection is read-only.
- Suggested-question keys are encrypted in the browser (AES-256-GCM) and decrypted on the server.
- Security and error handling:
  - helmet, a CORS allowlist, rate limiting, a 10 kB body limit and request IDs.
  - Zod validation for env and request bodies.
  - A central error handler; unknown errors are masked as a generic 500.
- Graceful errors in the UI (network, timeout, invalid question, server errors) with a **Try again** button.
- Versioned prompts in `server/src/prompts/` with a regression suite (15 golden cases) and a per-provider report (`npm run eval:prompts`).
- 55 automated tests (Vitest + supertest): SQL builder safety, the read-only guard, crypto compatibility, intent matching, prompt regression cases, API behaviour and client helpers.

## Known limitations

- **Encrypting the question key in the browser is not real secrecy.** The secret ships inside the JS bundle. It stops casual tampering, but a determined user can extract the secret.
- The mock LLM only understands the question types it has keyword rules for.
- Real-provider integrations are written and type-checked but were not run against live APIs during the assessment (no keys were used). That means the 4 real-LLM-only regression cases have not run yet; only the mock report exists in `reports/`.
- Only one join per query, at most two group-by columns, and no computed ratios (for example approval rate) yet.
- SQLite has no query timeout. The data is small and row limits are capped, which keeps queries quick.
- API types are duplicated in client and server instead of living in a shared package.

## How I would productionise it

- **Database:** move to PostgreSQL with a dedicated **read-only DB role**, statement timeouts and connection pooling.
- **Question keys:** replace client-side encryption with server-issued **signed tokens** (HMAC/JWT), or just send the key and validate it on the server.
- **Access:** add authentication and per-user rate limits, and keep secrets in a secrets manager.
- **Observability:** structured logs to a central store (pino), metrics and tracing (OpenTelemetry), plus an audit log of every question and the generated query.
- **LLM:** add retries with backoff, response caching, and cost and token tracking. Run `npm run eval:prompts` in CI for every prompt or model change (with keys stored as CI secrets), and log the prompt version with each answer for traceability.
- **Shared code:** move the API contract into a `shared` workspace package.
- **Delivery:** CI that runs lint, typecheck, tests and `npm audit`, with Docker images for client and server.

---

## AI tools used and decisions made

**AI tool used:** Claude Code (Anthropic) wrote most of the code, the tests and this README, working from my instructions.

**Decisions I made myself:**

- **Repo layout:** `client/`, `server/` and `scripts/` as npm workspaces. The server is split into `routes / controllers / services / repository / data / lib / middlewares`.
- **No AI-written SQL:** the AI returns a structured QuerySpec (`table, metrics, filters, groupBy, orderBy, limit`) and our own helper builds the `SELECT`. The database is read-only from the API.
- **One response contract** `{ success, data, code }` with a shared helper, so the UI always handles responses the same way.
- **A generalised LLM configuration pipeline:** the provider is switched with `CURRENT_MODEL` plus the matching API key in `.env`. The mocked LLM is the default.
- **Prompts in their own `prompts/` folder, versioned and regression-tested** before any AI model or prompt change ships.
- **Mocked answers for suggested questions** keyed by a question key, which is **encrypted on the frontend and decrypted on the backend**.
- **Functional programming** on the backend, **zod** for validation, **helmet + CORS** and a **centralised error handler**.
- **Frontend architecture:**
  - Function components only; `Home` at `/` built from smaller components.
  - Constants live in `data/`, never inside components; small, split-up helpers in `lib/`.
  - Custom `hooks/` and React context for app-level state.
  - Config-driven UI with derived state and React 19 with the compiler instead of manual memoisation.
- **Stack choices:** SQLite (better-sqlite3), Recharts, Tailwind CSS, React Router, Vitest, INR currency, and file and function comments throughout.
