# Listas do usuário (quero / assisti) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Usuário logado com Google marca títulos como "quero assistir" ou "já assisti" e navega nessas listas por abas na home.

**Architecture:** Revive e adapta o auth/listas do histórico do git. Supabase (Google OAuth + Postgres com RLS) guarda as listas por usuário. A home vira um layout compartilhado (destaque + abas fixos; só o conteúdo de baixo troca) com abas Catálogo / Quero assistir / Já assisti via URL. Marcação por um controle "+" no card e no detalhe, que reflete o estado atual e grava via Server Actions.

**Tech Stack:** Next.js (App Router) + TypeScript, Supabase (`@supabase/ssr`), TMDB, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-24-listas-usuario-design.md`

**Fonte do código a reviver:** commit `cd66834` (arquivos `lib/supabase/*`, `proxy.ts`, `app/login/page.tsx`, `app/auth/callback/route.ts`, `components/AuthButtons.tsx`, `lib/lists*.ts`, `app/actions/lists.ts`, `supabase/migrations/0001_list_items.sql`). Recuperar com `git show cd66834:<caminho>`.

## Global Constraints

- **Auth só Google** (remover e-mail/senha e Google Sign-in do `login` antigo → só o botão Google).
- Estados **`'want'` | `'watched'`**, **mutuamente exclusivos**; sem "assistindo", **sem coluna `rating`** na tabela.
- Chamadas Supabase/TMDB só no **servidor**; RLS por `auth.uid()`. Região **BR**, **pt-BR**.
- Catálogo público continua funcionando **sem** Supabase configurado; recursos de lista degradam (pedem login).
- Reaproveitar `TitleCard` nas grades de lista; manter o visual escuro atual.

## Review Focus

- **Deslogado clica "+" ou aba de lista** → leva ao login do Google, sem quebrar. *(Teste na Task 5, via `isListTab`/`requireAuth` helper; manual.)*
- **Marcar de novo / mover want→watched** → uma linha só, status trocado, sem duplicar. *(Teste na Task 2, forma do SQL `ON CONFLICT`.)*
- **Aba de lista vazia** → estado vazio amigável. *(Teste na Task 5, via `hasResults` já existente.)*
- **Supabase não configurado** → catálogo normal; "+"/abas não quebram. *(Teste na Task 1, `supabaseConfigured`.)*
- **Destaque do estado nos cards logado vs deslogado** → deslogado, cards sem marca; logado, marca refletida. *(Coberto pela passagem de `status` opcional ao card — Task 4; manual.)*

---

### Task 1: Reviver auth Google + sessão + header

**Files:**
- Create (revive): `lib/supabase/server.ts`, `lib/supabase/client.ts`, `proxy.ts`, `app/auth/callback/route.ts`, `components/AuthButtons.tsx`, `lib/auth-routes.ts`
- Create: `app/login/page.tsx` (só Google)
- Modify: `components/SiteHeader.tsx` (incluir `AuthButtons`)
- Test: `lib/__tests__/auth-routes.test.ts`

**Interfaces:**
- Produces: `createClient()` (server e browser), `supabaseConfigured(): boolean`; `AuthButtons` no header; `/login` com botão Google; `/auth/callback` trocando o code por sessão; `proxy.ts` atualizando a sessão (sem redirect de rota protegida — as listas são abas, não rotas).

- [ ] **Step 1: Escrever o teste**

```ts
test("supabaseConfigured reflete a presença das envs", () => {
  // sem envs → false; com NEXT_PUBLIC_SUPABASE_URL e ANON_KEY → true
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/auth-routes.test.ts` — Expected: FAIL.
- [ ] **Step 3: Reviver os arquivos** de `cd66834` (ajustando: `login/page.tsx` só com o botão Google; `proxy.ts` só atualiza sessão, sem `isProtectedPath`/redirect). Reviver `lib/auth-routes.ts` mantendo `supabaseConfigured`. Encaixar `AuthButtons` no `SiteHeader`. Reinstalar deps: `npm install @supabase/ssr @supabase/supabase-js`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/auth-routes.test.ts` — Expected: PASS.
- [ ] **Step 5: Config + verificação manual** — criar projeto Supabase, habilitar provedor **Google** (com credenciais OAuth do Google Cloud), preencher `.env.local` e as URLs de redirect. Confirmar: login com Google, header mostra identidade + sair, logout.
- [ ] **Step 6: Commit** — `git add ... && git commit -m "feat: revive Supabase Google auth"`.

---

### Task 2: Migration (dois estados) + acesso aos dados

**Files:**
- Create: `supabase/migrations/0001_list_items.sql` (revive, sem `rating`, status `want`/`watched`)
- Create: `lib/lists-types.ts`, `lib/lists.ts`
- Test: `lib/__tests__/lists.test.ts`

**Interfaces:**
- Produces:
  - `type Status = "want" | "watched"`; `STATUS_LABELS: Record<Status,string>`; `interface ListItem { tmdbId; mediaType; title; posterPath; status }`.
  - `statusKey(mediaType: MediaType, tmdbId: number): string` (puro, ex.: `"movie:603"`).
  - `setStatus(input: { tmdbId; mediaType; title; posterPath; status }): Promise<void>` (RPC `set_list_status`, upsert por `ON CONFLICT` que troca status sem duplicar).
  - `removeListItem(key: { tmdbId; mediaType }): Promise<void>`.
  - `getMyList(status: Status): Promise<ListItem[]>`.
  - `getMyStatuses(): Promise<Record<string, Status>>` (chaveado por `statusKey`), para destacar os cards do catálogo.

- [ ] **Step 1: Escrever os testes** (puros + forma do SQL)

```ts
test("statusKey compõe media:id", () => {
  expect(statusKey("movie", 603)).toBe("movie:603");
});
test("a migration troca status via ON CONFLICT sem duplicar e só tem want/watched", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0001_list_items.sql"), "utf8");
  expect(sql).toMatch(/on conflict\s*\(\s*user_id\s*,\s*tmdb_id\s*,\s*media_type\s*\)\s*do update/i);
  expect(sql).toMatch(/check \(status in \('want', 'watched'\)\)/i);
  expect(sql.toLowerCase()).not.toContain("rating");
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/lists.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implementar** a migration (revive de `cd66834`, remover `rating`, `status in ('want','watched')`, manter PK/RLS/`set_list_status`), `lib/lists-types.ts` (`Status`/`STATUS_LABELS`/`ListItem`/`statusKey`) e `lib/lists.ts` (`setStatus`/`removeListItem`/`getMyList`/`getMyStatuses`, mapeando linhas por `statusKey`).
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/lists.test.ts` — Expected: PASS.
- [ ] **Step 5: Config + verificação manual** — aplicar a migration no Supabase; conferir que marcar duas vezes não duplica e que mover want→watched mantém uma linha.
- [ ] **Step 6: Commit** — `git add supabase lib && git commit -m "feat: list_items schema (two states) and data access"`.

---

### Task 3: Controle de marcação "+" (reflete o estado)

**Files:**
- Create: `components/MarkButton.tsx` (client), `app/actions/lists.ts`
- Test: `components/__tests__/MarkButton.test.tsx`

**Interfaces:**
- Consumes: `Status`/`STATUS_LABELS` (Task 2); Server Actions.
- Produces:
  - `app/actions/lists.ts`: `setStatusAction(input)`, `removeAction(key)` → gravam (Task 2) e `revalidatePath("/")`.
  - `MarkButton({ item, current, loggedIn }: { item: { tmdbId; mediaType; title; posterPath }; current: Status | null; loggedIn: boolean })` — botão "+" que abre um menu com **Quero assistir / Já assisti / Remover**, marcando (`aria-pressed`/✓) a opção igual a `current`; deslogado, o clique leva a `/login`.

- [ ] **Step 1: Escrever o teste**

```tsx
test("MarkButton marca a opção do estado atual", () => {
  render(<MarkButton item={ITEM} current="want" loggedIn={true} />);
  // abrir o menu e checar que "Quero assistir" está marcado (aria-pressed=true) e "Já assisti" não
});
test("MarkButton deslogado leva ao login", () => {
  render(<MarkButton item={ITEM} current={null} loggedIn={false} />);
  // o gatilho é um link/ação para /login
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run components/__tests__/MarkButton.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implementar** `MarkButton` (menu com as 3 ações, estado atual marcado; deslogado → `/login`) e as Server Actions em `app/actions/lists.ts`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run components/__tests__/MarkButton.test.tsx` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add components app && git commit -m "feat: add MarkButton and list server actions"`.

---

### Task 4: Encaixar a marcação nos cards e no detalhe

**Files:**
- Modify: `components/TitleCard.tsx`, `components/RowCard.tsx` (overlay do `MarkButton`)
- Modify: `app/title/[media]/[id]/page.tsx` (controle de marcação)
- Test: Create `components/__tests__/TitleCard.test.tsx` (o `MarkButton` só aparece quando `loggedIn` é passado)

**Interfaces:**
- Consumes: `MarkButton` (Task 3); `getMyStatuses`/`statusKey` (Task 2); sessão (Task 1).
- Produces: `TitleCard`/`RowCard` aceitam props opcionais `status?: Status | null` e `loggedIn?: boolean` e renderizam `MarkButton` quando aplicável. A página de detalhe carrega sessão + status atual e mostra o `MarkButton`.

- [ ] **Step 1: Escrever o teste do card** — sem `loggedIn`, o card não mostra o controle "+"; com `loggedIn`, mostra. (Escrever primeiro, ver falhar.)
- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run components/__tests__/TitleCard.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implementar** as props opcionais em `TitleCard`/`RowCard` e encaixar o `MarkButton`; na página de detalhe, carregar sessão + `getMyStatuses`/status do título e passar ao controle.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run components/__tests__/TitleCard.test.tsx` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add components app && git commit -m "feat: wire MarkButton into cards and detail"`.

---

### Task 5: Abas na home (layout compartilhado) + grades de lista

**Files:**
- Create: `components/HomeTabs.tsx`; adicionar `parseLista` a `lib/lists-types.ts`
- Modify: `app/page.tsx` (layout compartilhado + branch de conteúdo); `lib/__tests__/lists.test.ts` (caso de `parseLista`)
- Test: `components/__tests__/HomeTabs.test.tsx`

**Interfaces:**
- Consumes: `getMyList`/`getMyStatuses`/`Status` (Task 2); `getTrending`/`getPopular`/`getTopRated`; `Hero`/`TitleRow`/`TitleGrid`/`RatingFilter`; sessão (Task 1); `hasResults`/`parseNota` existentes.
- Produces:
  - `parseLista(value): Status | null` em `lib/lists-types.ts` (`"quero"→"want"`, `"assisti"→"watched"`, resto → null).
  - `HomeTabs({ active }: { active: Status | null })` — links Catálogo (`/`), Quero assistir (`/?lista=quero`), Já assisti (`/?lista=assisti`) com `scroll={false}` e marcação da aba ativa (`aria-current`).

- [ ] **Step 1: Escrever os testes**

```ts
test("parseLista mapeia quero/assisti e rejeita o resto", () => {
  expect(parseLista("quero")).toBe("want");
  expect(parseLista("assisti")).toBe("watched");
  expect(parseLista("foo")).toBeNull();
  expect(parseLista(undefined)).toBeNull();
});
```
```tsx
test("HomeTabs linka as três abas e marca a ativa", () => {
  render(<HomeTabs active="want" />);
  // Catálogo→"/", Quero assistir→"/?lista=quero" com aria-current, Já assisti→"/?lista=assisti"
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/lists.test.ts components/__tests__/HomeTabs.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implementar** `parseLista`, `HomeTabs`, e reescrever `app/page.tsx` como layout compartilhado: sempre renderiza `Hero` (tendências) + `HomeTabs`; lê `lista = parseLista(searchParams.lista)`. Se `lista` null → aba Catálogo (filtro de nota + fileiras; se logado, carrega `getMyStatuses` e passa `status`/`loggedIn` aos cards). Se `lista` e logado → grade de `getMyList(lista)` (via `TitleGrid`), com estado vazio quando `hasResults` for falso. Se `lista` e deslogado → aviso + link de login.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/lists.test.ts components/__tests__/HomeTabs.test.tsx` — Expected: PASS.
- [ ] **Step 5: Verificar** — `npm test` (Expected: PASS) e `npm run build` (Expected: exit 0).
- [ ] **Step 6: Verificação manual** — logado: marcar títulos pelo card e pelo detalhe; alternar abas (topo/rolagem mantidos); listas refletem as marcações; cards do catálogo mostram o estado; deslogado: abas de lista e "+" pedem login.
- [ ] **Step 7: Commit** — `git add . && git commit -m "feat: home tabs with user lists"`.
