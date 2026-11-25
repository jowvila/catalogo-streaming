# Listas do usuário (quero assistir / já assisti) — Documento de Design

Data: 2026-11-24
Status: para aprovação

## Intenção e o porquê

Deixar a pessoa, **logada com Google**, marcar títulos como **"quero assistir"**
ou **"já assisti"**, e navegar nessas listas por **abas na home**. Hoje o app é
só catálogo público; não há como guardar o que você quer ver ou já viu. Isso
transforma o catálogo também num diário/fila pessoal.

Atalho que baratea muito: o histórico do git já tem uma versão de **Supabase
auth + tabela `list_items` + marcação** (commits `a3a09e7`, `ccafe21`,
`cd66834`), removida pelo refactor "só catálogo" (`c76e1f5`). Vamos **ressuscitar
e adaptar** esse código.

## Objetivos

- **Login com Google** via Supabase (sem e-mail/senha).
- Marcar um título como **"quero assistir"** ou **"já assisti"**; os estados são
  **mutuamente exclusivos** (marcar "já assisti" tira de "quero"), e dá pra
  **remover**.
- Marcar de **dois lugares**: um botão **"+"** em cada **card** (menu: Quero
  assistir / Já assisti / Remover) e o mesmo controle na **página de detalhe**.
- **Abas na home**: **Catálogo · Quero assistir · Já assisti**. Catálogo é o que
  já existe (destaque + filtro de nota + fileiras). As abas de lista mostram uma
  grade dos títulos marcados. Trocar de aba mantém topo e rolagem (como o
  filtro).
- Cada usuário só vê as **próprias** listas (RLS no Supabase).
- Deslogado: o catálogo funciona normal; as abas de lista e o "+" **pedem login**.

## Não-objetivos / anti-objetivos

- Sem estado "assistindo" (só os dois) e **sem nota do usuário** (a nota exibida
  é a do TMDB, que já existe).
- Sem login por e-mail/senha nesta versão (só Google).
- Sem recursos sociais (compartilhar listas, seguir amigos).
- Perder as marcações do usuário seria fracasso — os dados ficam no Supabase,
  não no navegador.
- A chave do TMDB continua **só no servidor**.

## Restrições

- O usuário precisa criar um **projeto no Supabase** e credenciais **OAuth do
  Google** (Google Cloud), e informar as variáveis de ambiente. Eu guio o passo
  a passo.
- Construir sobre o estado atual (visual Netflix + filtro de nota), que está no
  branch não-mergeado `feature/ui-polish`.
- Região **BR**, idioma **pt-BR**, Next.js App Router + TypeScript — como o resto.

## Abordagens

**A — Ressuscitar e adaptar o código antigo. ESCOLHIDA.** Traz de volta os
clients do Supabase, o middleware de sessão, a tabela `list_items` (+RLS) e a
marcação, adaptando para: Google-only, dois estados, abas na home (em vez de
página separada) e marcação a partir do card.
*Rejeitada:* **B — refazer do zero.** Sem ganho; o código antigo é sólido e
reaproveitável, refazer só custa tempo.

## Decisões de "como" (já tomadas)

- **Auth:** Google via Supabase (`@supabase/ssr`), com middleware/`proxy.ts`
  atualizando a sessão. O catálogo continua público; as abas de lista exigem
  sessão.
- **Tabela `list_items`:** `user_id`, `tmdb_id`, `media_type`, `title`,
  `poster_path`, `status` (`'want'` | `'watched'`), `created_at`, `updated_at`;
  **única por (`user_id`,`tmdb_id`,`media_type`)**, RLS por dono. Função/upsert
  que troca o status sem duplicar.
- **Abas na home via URL**, com `scroll={false}` (mantendo a rolagem). Catálogo é
  o estado sem parâmetro; o filtro de nota pertence à aba Catálogo.
- **Marcação:** um componente de marcação ("+") reutilizado no card e no detalhe,
  chamando **Server Actions** que gravam no Supabase e **revalidam** a view.
- **Deslogado:** abas de lista e o "+" levam ao login do Google (voltando de onde
  estava).
- **O "+" reflete o estado atual** (decisão do autor): o menu indica em qual lista
  o título já está. Para isso, as views do catálogo carregam os status marcados do
  usuário (um mapa `tmdb_id+media_type → status`) e o passam aos cards.
- **Topo fixo entre abas** (decisão do autor): o destaque (hero) e a barra de abas
  ficam montados em todas as abas; só a região de conteúdo abaixo troca
  (layout compartilhado), preservando a rolagem.
- **Cards das abas de lista** (decisão do assistente): usam o snapshot salvo no
  banco (`title` + `poster_path`), reaproveitando `TitleCard` (a nota do TMDB pode
  não aparecer nesses cards; o detalhe traz tudo). Sem refazer chamadas ao TMDB.
- **Sessão/logout** (decisão do assistente): reviver o controle de login/logout no
  `SiteHeader` (avatar/identidade + sair), como na versão antiga.

## A cargo do builder

- Nome exato do parâmetro das abas (ex.: `?lista=quero` / `?lista=assisti`) e do
  componente de abas.
- Forma do menu "+" no card (dropdown/overlay) e o estado vazio de cada lista.
- Tipos/constraints exatos da migration e o nome da função de upsert.
- Como o card descobre se há sessão (renderização no servidor) para decidir entre
  marcar e pedir login.
- Estilo pra casar com o visual atual (escuro/Netflix).
- Reaproveitar `TitleCard`/grade nas abas de lista.

## Perguntas em aberto para o autor

Resolvidas na revisão (decisões do autor, 2026-11-24):
1. **O "+" mostra o estado atual** do título (em qual lista está) — sim.
2. **O destaque (hero) permanece** no topo também nas abas de lista; só o conteúdo
   de baixo troca.

Decisões menores do assistente: cards das abas de lista vêm do snapshot do banco
(sem refetch no TMDB); login/logout no `SiteHeader`.

Nenhuma pergunta em aberto no momento.
