# Filtro por nota na home — Design (curto)

Data: 2026-11-24
Status: para aprovação

## Intenção e o porquê

Deixar a pessoa filtrar a home por **nota**, vendo uma lista real dos títulos
mais bem avaliados acima de um corte (ex.: 8+). Hoje a home só mostra
populares/tendências; quem quer "os muito bem avaliados" não tem como chegar
neles. A nota é a do **TMDB** (`vote_average`, 0–10) — não é literalmente a do
IMDb, mas cumpre o mesmo papel.

## Objetivos

- Uma barra de filtro no topo da home com as faixas: **Todos · 7+ · 8+ · 9+**.
- Sem filtro ("Todos"): a home fica como está (destaque + fileiras atuais).
- Com uma faixa ativa: a home mostra **duas seções** — "Filmes mais bem
  avaliados" e "Séries mais bem avaliadas" — com títulos de nota ≥ o corte,
  ordenados por nota (maior primeiro), vindos do `discover` do TMDB.
- O filtro vive na **URL** (`/?nota=8`), então o link é compartilhável e a
  página é renderizada no servidor.

## Não-objetivos / anti-objetivos

- Não filtrar escondendo cards já carregados (queremos lista de verdade).
- Não criar rota de API própria nem estado no cliente (fica no servidor/URL).
- Não é a nota do IMDb de verdade; não prometer isso na interface.
- Falhar se a lista filtrada vier com títulos obscuros (nota alta, pouquíssimos
  votos) — por isso exigimos um mínimo de votos.

## Restrições

- Chamada ao TMDB no **servidor** (chave protegida), região **BR**, idioma
  **pt-BR** — igual ao resto do app.
- Reaproveitar o mapeamento `CatalogItem` e os componentes de fileira
  (`TitleRow`/`RowCard`) já existentes.

## Abordagem (escolhida: A)

**A — Filtro na URL + busca no servidor.** Os botões de faixa são links que
definem `?nota=X`. A home (Server Component, já `force-dynamic`) lê o
parâmetro; com ele, chama `/discover/movie` e `/discover/tv` com
`vote_average.gte=X`, um `vote_count.gte` mínimo, `sort_by=vote_average.desc`,
`watch_region=BR`, e renderiza as duas seções.
*Rejeitadas:* **B** (estado no cliente + API própria) só adiciona JS e uma rota
nova sem ganho; **C** (filtrar no navegador o que já carregou) não dá uma lista
real.

## Decisões de "como"

- Novo método no cliente TMDB: `getTopRated(media, minRating)` usando
  `discover`, com os parâmetros acima.
- Home passa a ler `searchParams.nota`; valores válidos: `7`, `8`, `9`
  (qualquer outro = sem filtro).
- Barra de filtro sempre visível no topo; a faixa ativa fica destacada. Os
  botões são links (`<Link href="/?nota=8">`).
- As seções filtradas usam `TitleRow` (fileiras horizontais), pra manter a
  linguagem visual da home.

## A cargo do builder

- O **mínimo de votos** (`vote_count.gte`) — proposta: ~300 para filmes e ~100
  para séries, ajustável se vier pobre ou poluído.
- Posição/estilo exatos da barra de filtro (seguir o visual atual).
- Texto/label da nota na barra (ex.: deixar claro que é nota do público/TMDB).
