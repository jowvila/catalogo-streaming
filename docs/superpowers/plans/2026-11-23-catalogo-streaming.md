# Catálogo de Streaming — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um site web responsivo onde a pessoa navega por um catálogo de filmes e séries, vê em qual streaming cada título está disponível no Brasil, e (com conta) mantém listas pessoais de acompanhamento.

**Architecture:** App único em Next.js (App Router, TypeScript). As chamadas ao TMDB acontecem só no servidor (Server Components e Route Handlers), mantendo a chave protegida; a disponibilidade é buscada ao vivo a cada visualização. Supabase fornece autenticação e um Postgres com Row Level Security para as listas por usuário. Catálogo e busca são públicos; as listas exigem login.

**Tech Stack:** Next.js (App Router) + TypeScript, Tailwind CSS, Supabase (`@supabase/ssr` para Auth + Postgres), TMDB API v3/v4, Vitest + @testing-library/react (jsdom). Deploy na Vercel.

**Spec:** `docs/superpowers/specs/2026-11-23-catalogo-streaming-design.md`

## Global Constraints

- A chave do TMDB fica **apenas no servidor** (variável de ambiente, nunca em código de cliente nem em `NEXT_PUBLIC_*`).
- Região de disponibilidade fixa: **`watch_region=BR`**. Idioma dos dados: **`language=pt-BR`**.
- Exibir disponibilidade apenas por assinatura (**`flatrate`**); ignorar `rent`/`buy`.
- Sempre que a disponibilidade for exibida, mostrar **atribuição ao JustWatch** ("Dados de disponibilidade: JustWatch"). O builder confere os termos de uso vigentes do TMDB sobre atribuição e cache.
- Séries tratadas como um todo (sem temporada/episódio).
- Nota de 1 a 5 é **opcional** e preservada ao mudar de estado.
- Camadas gratuitas; não otimizar para escala.
- Todo commit criado durante a execução termina com a linha de atribuição:
  `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`.

## Review Focus

- **Título sem provider de assinatura no BR** → a tela de detalhe mostra "indisponível no Brasil por assinatura", sem quebrar. *(Teste na Task 4.)*
- **Busca sem resultados** → estado vazio amigável, não uma tela em branco ou erro. *(Teste na Task 3.)*
- **TMDB indisponível / erro de rede ou status não-2xx** → a página mostra um aviso de erro em vez de estourar exceção. *(Teste na Task 2.)*
- **Usuário anônimo tentando acessar rota de listas** → redirecionado para o login. *(Teste na Task 5.)*
- **Marcar o mesmo título de novo / trocar de estado** → não duplica (único por `user_id`+`tmdb_id`+`media_type`); a nota sobrevive à troca de estado. *(Teste na Task 6.)*

---

### Task 1: Scaffolding do projeto e harness de testes

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `app/layout.tsx`, `app/page.tsx`
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Create: `.env.example`, `.env.local` (não versionado), `.gitignore`
- Test: `app/__tests__/smoke.test.tsx`

**Interfaces:**
- Consumes: nada.
- Produces: projeto Next.js que builda e roda; Vitest configurado com jsdom e RTL; variáveis de ambiente declaradas em `.env.example` (`TMDB_API_TOKEN`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

- [ ] **Step 1: Criar o app Next.js** (App Router, TypeScript, Tailwind, `src/`=não, import alias `@/*`) usando `create-next-app`. Adicionar Vitest, @testing-library/react, @testing-library/jest-dom, jsdom como devDependencies.
- [ ] **Step 2: Configurar o Vitest** (`vitest.config.ts` com ambiente jsdom, alias `@/`) e `vitest.setup.ts` importando `@testing-library/jest-dom`. Adicionar script `"test": "vitest run"`.
- [ ] **Step 3: Escrever o teste de fumaça**

```tsx
// renderiza a home e confirma que o título do app aparece
test("home renderiza o nome do app", () => {
  render(<Home />)
  expect(screen.getByRole("heading", { name: /cat[aá]logo/i })).toBeInTheDocument()
})
```

- [ ] **Step 4: Rodar o teste e ver falhar** — Run: `npm test` — Expected: FAIL (heading ausente).
- [ ] **Step 5: Implementar `app/page.tsx`** com um heading mínimo que satisfaça o teste; criar `.env.example` com as três variáveis acima (valores vazios).
- [ ] **Step 6: Rodar o teste e ver passar** — Run: `npm test` — Expected: PASS. Rodar `npm run build` e confirmar build ok.
- [ ] **Step 7: Commit** — `git init` se necessário; `git add -A && git commit -m "chore: scaffold Next.js app with Vitest"`.

---

### Task 2: Cliente TMDB (server-only)

**Files:**
- Create: `lib/tmdb.ts`, `lib/tmdb-types.ts`
- Test: `lib/__tests__/tmdb.test.ts`

**Interfaces:**
- Consumes: `process.env.TMDB_API_TOKEN`.
- Produces:
  - `searchMulti(query: string): Promise<CatalogItem[]>`
  - `getPopular(media: "movie" | "tv"): Promise<CatalogItem[]>`
  - `getDetails(media: "movie" | "tv", id: number): Promise<TitleDetails>`
  - `getWatchProviders(media: "movie" | "tv", id: number): Promise<Provider[]>` — só `flatrate`, região BR.
  - `posterUrl(path: string | null, size?: string): string | null`
  - Tipos `CatalogItem { id; mediaType; title; posterPath; year }`, `TitleDetails { id; mediaType; title; overview; posterPath; year }`, `Provider { id; name; logoPath }`.
  - Em erro de rede ou status não-2xx, as funções lançam `TmdbError` (capturável pela UI).

- [ ] **Step 1: Escrever os testes** (mockando `global.fetch`):

```ts
test("getPopular monta a URL com region=BR, language=pt-BR e Bearer", async () => {
  // assert: fetch chamado com /movie/popular, params watch_region/language, header Authorization Bearer
})
test("getWatchProviders retorna só flatrate do BR mapeado para Provider[]", async () => {
  // dado results.BR.flatrate = [{provider_id, provider_name, logo_path}] e results.BR.rent = [...]
  // assert: retorna apenas os de flatrate, mapeados; rent/buy ignorados
})
test("getWatchProviders retorna [] quando não há BR ou não há flatrate", async () => {})
test("getDetails lança TmdbError quando o fetch responde 500", async () => {})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test lib` — Expected: FAIL (módulo inexistente).
- [ ] **Step 3: Implementar `lib/tmdb.ts`** com as assinaturas acima. Usar `fetch` com base `https://api.themoviedb.org/3`, header `Authorization: Bearer ${token}`, e sempre `language=pt-BR`; nos endpoints de providers usar os dados de `results.BR.flatrate`. Marcar o módulo como server-only (`import "server-only"`).
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test lib` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add lib && git commit -m "feat: add server-side TMDB client"`.

---

### Task 3: Home (populares) e busca — rotas públicas

**Files:**
- Create: `app/page.tsx` (substitui o placeholder), `app/search/page.tsx`
- Create: `components/TitleCard.tsx`, `components/TitleGrid.tsx`, `components/SearchBar.tsx`
- Test: `components/__tests__/TitleGrid.test.tsx`, `components/__tests__/SearchBar.test.tsx`

**Interfaces:**
- Consumes: `getPopular`, `searchMulti`, `posterUrl` da Task 2; tipo `CatalogItem`.
- Produces: `TitleGrid({ items }: { items: CatalogItem[] })` renderiza cards com link para `/title/{mediaType}/{id}`; estado vazio quando `items` está vazio.

- [ ] **Step 1: Escrever os testes**

```tsx
test("TitleGrid renderiza um card por item com link para a página de detalhe", () => {})
test("TitleGrid mostra estado vazio quando não há itens", () => {
  render(<TitleGrid items={[]} />)
  expect(screen.getByText(/nenhum título encontrado/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test components` — Expected: FAIL.
- [ ] **Step 3: Implementar** `TitleCard`, `TitleGrid` (com estado vazio), `SearchBar` (input que navega para `/search?q=...`). Implementar `app/page.tsx` como Server Component que chama `getPopular("movie")` e `getPopular("tv")`; `app/search/page.tsx` lê `searchParams.q` e chama `searchMulti`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test components` — Expected: PASS.
- [ ] **Step 5: Verificação manual** — `npm run dev`, abrir a home e fazer uma busca; confirmar cards e estado vazio para busca sem resultado.
- [ ] **Step 6: Commit** — `git add app components && git commit -m "feat: add home and search pages"`.

---

### Task 4: Página de detalhe com "onde assistir" (ao vivo)

**Files:**
- Create: `app/title/[media]/[id]/page.tsx`
- Create: `components/ProviderList.tsx`, `components/JustWatchAttribution.tsx`
- Test: `components/__tests__/ProviderList.test.tsx`

**Interfaces:**
- Consumes: `getDetails`, `getWatchProviders`, `posterUrl` da Task 2; tipos `TitleDetails`, `Provider`.
- Produces: `ProviderList({ providers }: { providers: Provider[] })` — lista os streamings; quando vazio mostra "indisponível no Brasil por assinatura". Sempre acompanhado de `JustWatchAttribution`.

- [ ] **Step 1: Escrever os testes**

```tsx
test("ProviderList lista os streamings quando há providers", () => {})
test("ProviderList mostra aviso quando não há provider de assinatura no BR", () => {
  render(<ProviderList providers={[]} />)
  expect(screen.getByText(/indispon[ií]vel no brasil por assinatura/i)).toBeInTheDocument()
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test components/__tests__/ProviderList` — Expected: FAIL.
- [ ] **Step 3: Implementar** `ProviderList` (com o aviso de vazio), `JustWatchAttribution`, e a página `app/title/[media]/[id]/page.tsx` como Server Component que chama `getDetails` e `getWatchProviders` ao vivo e trata `TmdbError` com uma mensagem de erro amigável (usar `error.tsx` do segmento ou try/catch).
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test components/__tests__/ProviderList` — Expected: PASS.
- [ ] **Step 5: Verificação manual** — abrir um título com streaming no BR e um sem; confirmar a lista, o aviso e a atribuição ao JustWatch.
- [ ] **Step 6: Commit** — `git add app components && git commit -m "feat: add title detail page with watch providers"`.

---

### Task 5: Supabase e autenticação (rotas públicas vs. protegidas)

**Files:**
- Create: `lib/supabase/client.ts`, `lib/supabase/server.ts`, `middleware.ts`
- Create: `app/login/page.tsx`, `app/auth/callback/route.ts`, `components/AuthButtons.tsx`
- Test: `lib/__tests__/protected-routes.test.ts`

**Interfaces:**
- Consumes: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Produces: helpers `createServerClient()` e `createBrowserClient()` (via `@supabase/ssr`); `middleware.ts` que protege as rotas de listas; `isProtectedPath(pathname: string): boolean`.

- [ ] **Step 1: Escrever o teste da regra de proteção**

```ts
test("isProtectedPath protege /lists e libera o catálogo", () => {
  expect(isProtectedPath("/lists")).toBe(true)
  expect(isProtectedPath("/")).toBe(false)
  expect(isProtectedPath("/title/movie/1")).toBe(false)
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test protected-routes` — Expected: FAIL.
- [ ] **Step 3: Implementar** os clients Supabase com `@supabase/ssr`, `isProtectedPath`, e `middleware.ts` que redireciona anônimos de rotas protegidas para `/login`. Implementar `app/login/page.tsx` com login por **e-mail/senha** e botão **Google** (OAuth), e `app/auth/callback/route.ts` para o retorno do OAuth. `AuthButtons` mostra entrar/sair conforme a sessão.
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test protected-routes` — Expected: PASS.
- [ ] **Step 5: Config + verificação manual** — criar projeto no Supabase, preencher `.env.local`, habilitar provedores Email e Google (com credenciais OAuth). Confirmar: cadastro, login, logout, e que `/lists` redireciona para `/login` quando deslogado.
- [ ] **Step 6: Commit** — `git add lib middleware.ts app components && git commit -m "feat: add Supabase auth and protected routing"`.

---

### Task 6: Esquema do banco e camada de acesso às listas

**Files:**
- Create: `supabase/migrations/0001_list_items.sql`
- Create: `lib/lists.ts`, `lib/lists-types.ts`
- Test: `lib/__tests__/lists.test.ts`

**Interfaces:**
- Consumes: client Supabase da Task 5.
- Produces:
  - Tabela `list_items(user_id uuid, tmdb_id int, media_type text, title text, poster_path text, status text, rating int null, created_at, updated_at)`, **única por (`user_id`,`tmdb_id`,`media_type`)**, com RLS (cada um só vê/edita as próprias linhas). `status` ∈ {`want`,`watching`,`watched`}; `rating` só permitido 1..5 ou null.
  - `upsertListItem(input): Promise<void>` (insere ou atualiza o status **sem apagar `rating`**).
  - `setRating(key, rating: number | null): Promise<void>`.
  - `removeListItem(key): Promise<void>`.
  - `getMyLists(): Promise<Record<Status, ListItem[]>>`.
  - `groupByStatus(items: ListItem[]): Record<Status, ListItem[]>` (função pura).

- [ ] **Step 1: Escrever os testes da função pura e das regras**

```ts
test("groupByStatus separa em want/watching/watched", () => {})
test("groupByStatus devolve as três chaves mesmo vazias", () => {})
// regra de preservação da nota (documentada no SQL/upsert):
test("upsert de status usa ON CONFLICT sem sobrescrever rating", () => {
  // asserta a forma do comando: ON CONFLICT(user_id,tmdb_id,media_type) DO UPDATE SET status=..., updated_at=... (rating fora do SET)
})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test lists` — Expected: FAIL.
- [ ] **Step 3: Implementar** a migration SQL (tabela + índice único + RLS + checagem de `rating`), `groupByStatus`, e as funções de acesso. O `upsertListItem` usa `ON CONFLICT (user_id,tmdb_id,media_type) DO UPDATE SET status, updated_at` — **sem** tocar em `rating`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test lists` — Expected: PASS.
- [ ] **Step 5: Config + verificação manual** — aplicar a migration no Supabase; via app (próxima task) ou SQL, confirmar que marcar duas vezes não duplica e que trocar o status mantém a nota.
- [ ] **Step 6: Commit** — `git add supabase lib && git commit -m "feat: add list_items schema and data access"`.

---

### Task 7: Marcar/avaliar títulos e página "Minhas listas"

**Files:**
- Create: `app/lists/page.tsx`
- Create: `components/ListActions.tsx`, `components/RatingStars.tsx`
- Create: `app/actions/lists.ts` (Server Actions)
- Modify: `app/title/[media]/[id]/page.tsx` (encaixar `ListActions` quando logado)
- Test: `components/__tests__/RatingStars.test.tsx`

**Interfaces:**
- Consumes: `upsertListItem`, `setRating`, `removeListItem`, `getMyLists` da Task 6; sessão da Task 5.
- Produces: Server Actions que chamam a camada da Task 6; `ListActions` (botões Quero assistir / Assistindo / Já assisti + remover); `RatingStars({ value, onChange })` 1..5, opcional (permite limpar).

- [ ] **Step 1: Escrever o teste**

```tsx
test("RatingStars destaca N estrelas e dispara onChange ao clicar", () => {})
test("RatingStars permite limpar a nota (opcional)", () => {})
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npm test RatingStars` — Expected: FAIL.
- [ ] **Step 3: Implementar** `RatingStars`, `ListActions` (chamando as Server Actions de `app/actions/lists.ts`), encaixar `ListActions` na página de detalhe só para usuário logado, e `app/lists/page.tsx` (protegida) mostrando as três listas via `getMyLists`, com a nota visível/edição nos "Já assisti".
- [ ] **Step 4: Rodar e ver passar** — Run: `npm test RatingStars` — Expected: PASS.
- [ ] **Step 5: Verificação manual** — logado: marcar um título em cada estado, dar e limpar nota, trocar de estado (nota permanece), remover; conferir a página "Minhas listas".
- [ ] **Step 6: Commit** — `git add app components && git commit -m "feat: add list actions and My Lists page"`.

---

### Task 8: Deploy na Vercel

**Files:**
- Create: `README.md` (setup + variáveis de ambiente)

**Interfaces:**
- Consumes: tudo o que já existe.
- Produces: app publicado e funcionando com as variáveis de ambiente de produção.

- [ ] **Step 1:** Escrever no `README.md` o passo a passo de setup local e a lista de variáveis de ambiente.
- [ ] **Step 2:** Importar o repositório na Vercel; configurar `TMDB_API_TOKEN`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`; adicionar a URL de produção nas URLs de redirect do Supabase (OAuth Google).
- [ ] **Step 3: Verificação manual** — abrir a URL de produção; confirmar home, busca, detalhe com providers, login (e-mail e Google) e listas funcionando.
- [ ] **Step 4: Commit** — `git add README.md && git commit -m "docs: add setup and deploy instructions"`.
