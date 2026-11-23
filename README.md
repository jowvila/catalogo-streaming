# Catálogo de Streaming

Site para navegar por filmes e séries, ver em qual streaming cada título está
disponível no Brasil (dados do TMDB/JustWatch) e manter listas pessoais
(**Quero assistir**, **Assistindo**, **Já assisti**) com nota opcional.

Stack: Next.js (App Router) + TypeScript, Tailwind CSS, Supabase (Auth +
Postgres), TMDB API. Testes com Vitest.

## Pré-requisitos

- Node.js 20+ e npm.
- Uma conta gratuita no [TMDB](https://www.themoviedb.org/) com um **token de
  leitura (API Read Access Token, v4)**.
- Um projeto gratuito no [Supabase](https://supabase.com/).

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

| Variável | Onde obter |
| --- | --- |
| `TMDB_API_TOKEN` | TMDB → Settings → API → *API Read Access Token*. Fica só no servidor. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → *Project URL*. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → *anon public key*. |

## Setup local

```bash
npm install
cp .env.example .env.local   # preencha os valores
npm run dev
```

Abra http://localhost:3000. O catálogo e a busca funcionam sem login; as
listas exigem uma conta.

## Banco de dados (Supabase)

1. No painel do Supabase, abra **SQL Editor** e rode o conteúdo de
   [`supabase/migrations/0001_list_items.sql`](supabase/migrations/0001_list_items.sql).
   Isso cria a tabela `list_items`, as políticas de Row Level Security e a
   função `set_list_status`.
2. Em **Authentication → Providers**, habilite:
   - **Email** (login por e-mail/senha);
   - **Google** — crie um OAuth Client no Google Cloud e informe Client ID e
     Secret. Em **Authentication → URL Configuration**, adicione as URLs de
     redirect: `http://localhost:3000/auth/callback` (local) e a de produção.

## Testes

```bash
npm test      # Vitest
npm run build # build de produção + type-check
```

## Deploy na Vercel

1. Suba o repositório para o GitHub e importe em
   [vercel.com/new](https://vercel.com/new).
2. Em **Settings → Environment Variables**, configure `TMDB_API_TOKEN`,
   `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. No Supabase, adicione a URL de produção (ex.:
   `https://seu-app.vercel.app/auth/callback`) às URLs de redirect do provedor
   Google.
4. Faça o deploy e confira: home, busca, página de detalhe com "onde assistir",
   login (e-mail e Google) e as listas.

## Fonte dos dados

Disponibilidade de streaming fornecida por **JustWatch** via TMDB.
