# Filtro por nota na home — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar a pessoa filtrar a home por nota (TMDB), vendo uma lista real dos filmes e séries mais bem avaliados acima de um corte (7+/8+/9+).

**Architecture:** A home (Server Component, `force-dynamic`) lê `?nota=X` da URL. Sem filtro, mostra o conteúdo atual (destaque + fileiras). Com filtro, chama o `discover` do TMDB no servidor para filmes e séries (nota ≥ X, mínimo de votos, ordenado por nota) e mostra duas seções. Os botões de faixa são links que mudam a URL.

**Tech Stack:** Next.js (App Router) + TypeScript, TMDB API, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-24-filtro-nota-design.md`

## Global Constraints

- Chamadas ao TMDB só no **servidor**; região **`watch_region=BR`**, idioma **`language=pt-BR`**.
- A nota é a do **TMDB** (`vote_average`); a interface não deve chamá-la de "IMDb".
- Reaproveitar `CatalogItem` e os componentes `TitleRow`/`RowCard` existentes.
- Faixas válidas: **7, 8, 9**. Qualquer outro valor = sem filtro.

## Review Focus

- **`?nota` inválido** (`foo`, `11`, vazio, ou lista) → tratado como "sem filtro", home normal, sem quebrar. *(Teste na Task 2.)*
- **Faixa sem resultados** (nenhum título ≥ corte com votos suficientes) → a view filtrada mostra um aviso amigável, não uma tela vazia. *(Teste na Task 4, via helper `hasResults`.)*
- **Marcação da faixa ativa** na barra (destaque/`aria-current`) → *(Teste na Task 3.)*
- **TMDB fora do ar durante o discover** → cai no boundary de erro existente (`app/error.tsx`). *(Coberto pelo `TmdbError` já testado; sem novo teste.)*

---

### Task 1: `getTopRated` no cliente TMDB

**Files:**
- Modify: `lib/tmdb.ts`
- Test: `lib/__tests__/tmdb.test.ts`

**Interfaces:**
- Consumes: `tmdbGet`, `toCatalogItem` (internos), tipo `CatalogItem`, `MediaType`.
- Produces: `getTopRated(media: MediaType, minRating: number): Promise<CatalogItem[]>` — chama `/discover/{media}` com `vote_average.gte=minRating`, `vote_count.gte` (300 para `movie`, 100 para `tv`), `sort_by=vote_average.desc`, `watch_region=BR`, `page=1`.

- [ ] **Step 1: Escrever o teste** (mockando `fetch`)

```ts
test("getTopRated monta /discover com nota mínima, votos, ordenação e BR", async () => {
  const fetchMock = mockFetchOnce({ results: [
    { id: 7, title: "Bem avaliado", poster_path: "/p.jpg", backdrop_path: "/b.jpg", vote_average: 8.7 },
  ]});
  const items = await getTopRated("movie", 8);
  const [url] = fetchMock.mock.calls[0];
  const s = String(url);
  expect(s).toContain("/discover/movie");
  expect(s).toContain("vote_average.gte=8");
  expect(s).toContain("sort_by=vote_average.desc");
  expect(s).toContain("watch_region=BR");
  expect(s).toContain("vote_count.gte=300");
  expect(items[0].id).toBe(7);
  expect(items[0].rating).toBe(8.7);
});
test("getTopRated usa vote_count.gte=100 para séries", async () => {
  const fetchMock = mockFetchOnce({ results: [] });
  await getTopRated("tv", 9);
  expect(String(fetchMock.mock.calls[0][0])).toContain("vote_count.gte=100");
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/tmdb.test.ts` — Expected: FAIL (`getTopRated` não existe).
- [ ] **Step 3: Implementar `getTopRated`** em `lib/tmdb.ts`, ao lado de `getPopular`. Monta os params acima (o `minRating` como string em `vote_average.gte`; `vote_count.gte` conforme a mídia) e mapeia com `toCatalogItem(raw, media)`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/tmdb.test.ts` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add lib/tmdb.ts lib/__tests__/tmdb.test.ts && git commit -m "feat: add getTopRated TMDB discover query"`.

---

### Task 2: Parser da faixa (`parseNota`)

**Files:**
- Create: `lib/rating-filter.ts`
- Test: `lib/__tests__/rating-filter.test.ts`

**Interfaces:**
- Produces:
  - `RATING_PRESETS: readonly [7, 8, 9]`
  - `type Nota = 7 | 8 | 9`
  - `parseNota(value: string | string[] | undefined): Nota | null` — retorna a faixa válida ou `null`.

- [ ] **Step 1: Escrever o teste**

```ts
test("parseNota aceita 7/8/9 e rejeita o resto", () => {
  expect(parseNota("7")).toBe(7);
  expect(parseNota("8")).toBe(8);
  expect(parseNota("9")).toBe(9);
  expect(parseNota("10")).toBeNull();
  expect(parseNota("foo")).toBeNull();
  expect(parseNota(undefined)).toBeNull();
  expect(parseNota(["8"])).toBeNull();
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/rating-filter.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implementar** `rating-filter.ts` com `RATING_PRESETS`, `Nota` e `parseNota` (string que seja exatamente "7"/"8"/"9" → número; qualquer outra coisa, incluindo array → `null`).
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/rating-filter.test.ts` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add lib/rating-filter.ts lib/__tests__/rating-filter.test.ts && git commit -m "feat: add nota filter parser"`.

---

### Task 3: Barra de filtro (`RatingFilter`)

**Files:**
- Create: `components/RatingFilter.tsx`
- Test: `components/__tests__/RatingFilter.test.tsx`

**Interfaces:**
- Consumes: `RATING_PRESETS`, `Nota` da Task 2.
- Produces: `RatingFilter({ active }: { active: Nota | null })` — renderiza "Todos" (link para `/`) e um link por preset (`/?nota=7` etc.) rotulado `7+`/`8+`/`9+`; o ativo recebe `aria-current="page"`.

- [ ] **Step 1: Escrever o teste**

```tsx
test("RatingFilter linka cada faixa e marca a ativa", () => {
  render(<RatingFilter active={8} />);
  expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "8+" })).toHaveAttribute("href", "/?nota=8");
  expect(screen.getByRole("link", { name: "8+" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "7+" })).not.toHaveAttribute("aria-current");
});
test("RatingFilter marca 'Todos' quando active é null", () => {
  render(<RatingFilter active={null} />);
  expect(screen.getByRole("link", { name: "Todos" })).toHaveAttribute("aria-current", "page");
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run components/__tests__/RatingFilter.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implementar** `RatingFilter` com `next/link`, iterando `RATING_PRESETS`. "Todos" → `/`; preset `n` → `/?nota=${n}` com rótulo `${n}+`. `aria-current="page"` no ativo (comparando com `active`). Seguir o visual escuro atual (faixa ativa destacada).
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run components/__tests__/RatingFilter.test.tsx` — Expected: PASS.
- [ ] **Step 5: Commit** — `git add components/RatingFilter.tsx components/__tests__/RatingFilter.test.tsx && git commit -m "feat: add rating filter bar"`.

---

### Task 4: Ligar o filtro na home

**Files:**
- Modify: `app/page.tsx`
- Modify: `lib/rating-filter.ts` (adicionar `hasResults`)
- Test: `lib/__tests__/rating-filter.test.ts` (adicionar caso)

**Interfaces:**
- Consumes: `getTopRated` (Task 1), `parseNota`/`Nota` (Task 2), `RatingFilter` (Task 3), `getPopular`/`getTrending`, `Hero`, `TitleRow`, `CatalogItem`.
- Produces: `hasResults(...lists: CatalogItem[][]): boolean` — `true` se qualquer lista tem item.

- [ ] **Step 1: Escrever o teste do helper**

```ts
test("hasResults é true só quando alguma lista tem item", () => {
  expect(hasResults([], [])).toBe(false);
  expect(hasResults([], [{ id: 1 } as CatalogItem])).toBe(true);
});
```

- [ ] **Step 2: Rodar e ver falhar** — Run: `npx vitest run lib/__tests__/rating-filter.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implementar `hasResults`** em `lib/rating-filter.ts`.
- [ ] **Step 4: Rodar e ver passar** — Run: `npx vitest run lib/__tests__/rating-filter.test.ts` — Expected: PASS.
- [ ] **Step 5: Ligar a home** — `app/page.tsx` vira `async function Home({ searchParams }: { searchParams: Promise<{ [k: string]: string | string[] | undefined }> })`. Ler `nota = parseNota((await searchParams).nota)`. Renderizar `<RatingFilter active={nota} />` sempre no topo. Se `nota` for null: conteúdo atual (Hero + 3 fileiras). Se `nota`: `const [filmes, series] = await Promise.all([getTopRated("movie", nota), getTopRated("tv", nota)])`; se `hasResults(filmes, series)`, mostrar `<TitleRow title="Filmes mais bem avaliados" items={filmes} />` e `<TitleRow title="Séries mais bem avaliadas" items={series} />`; senão, um aviso "Nenhum título encontrado nessa faixa.".
- [ ] **Step 6: Verificar** — Run: `npm test` (Expected: PASS) e `npm run build` (Expected: exit 0).
- [ ] **Step 7: Verificação manual** — `npm run dev`: home normal sem filtro; `/?nota=8` mostra as duas seções de bem avaliados; `/?nota=foo` cai na home normal; faixa ativa destacada.
- [ ] **Step 8: Commit** — `git add app/page.tsx lib/rating-filter.ts lib/__tests__/rating-filter.test.ts && git commit -m "feat: wire rating filter into home"`.
