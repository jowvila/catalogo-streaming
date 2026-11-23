# Catálogo de Streaming

Site para navegar por filmes e séries e ver em qual streaming cada título está
disponível no Brasil (dados do TMDB/JustWatch). Sem contas e sem banco de dados:
é só catálogo e busca.

> Contas e listas pessoais (salvar o que você quer assistir, já assistiu, etc.)
> ficam para uma versão futura. O histórico do git guarda uma primeira versão
> com Supabase + login, caso você queira retomá-la depois.

Stack: Next.js (App Router) + TypeScript, Tailwind CSS, TMDB API. Testes com
Vitest.

## Pré-requisitos

- Node.js 20+ e npm.
- Uma conta gratuita no [TMDB](https://www.themoviedb.org/) com um **token de
  leitura (API Read Access Token, v4)**.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

| Variável | Onde obter |
| --- | --- |
| `TMDB_API_TOKEN` | TMDB → Settings → API → *API Read Access Token*. Fica só no servidor. |

## Setup local

```bash
npm install
cp .env.example .env.local   # preencha o TMDB_API_TOKEN
npm run dev
```

Abra http://localhost:3000.

## Testes

```bash
npm test      # Vitest
npm run build # build de produção + type-check
```

## Deploy na Vercel

1. Suba o repositório para o GitHub e importe em
   [vercel.com/new](https://vercel.com/new).
2. Em **Settings → Environment Variables**, configure `TMDB_API_TOKEN`.
3. Faça o deploy e confira: home, busca e a página de detalhe com "onde assistir".

## Fonte dos dados

Disponibilidade de streaming fornecida por **JustWatch** via TMDB.
