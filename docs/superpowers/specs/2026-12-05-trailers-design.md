# Trailers dos títulos — Design (curto)

Data: 2026-12-05
Status: para aprovação

## Intenção e o porquê

Deixar a pessoa assistir ao **trailer** de um título sem sair do app,
preferindo o **trailer oficial** (em pt-BR quando houver). Hoje o catálogo
mostra sinopse e onde assistir, mas não dá uma prévia em vídeo — o trailer
ajuda a decidir o que ver.

## Objetivos

- Buscar os vídeos do título no TMDB (`/movie|tv/{id}/videos`) e escolher o
  melhor com a preferência: **oficial → tipo "Trailer" → pt-BR → inglês →
  qualquer trailer/teaser**; só considera vídeos do **YouTube**.
- Um botão **"▶ Assistir trailer"** que abre um **modal** com o player do
  YouTube (`youtube-nocookie`), fechando no X / clique fora / Esc.
- O botão aparece **no detalhe** (perto do título/sinopse) e **no destaque
  (hero) da home**.
- Se o título **não tiver** trailer, o botão simplesmente **não aparece**.

## Não-objetivos / anti-objetivos

- Sem autoplay de trailer no fundo do hero (ficou pra outra hora — decisão A).
- Sem baixar/hospedar vídeo; é embed do YouTube.
- Não quebrar nem pesar a página quando não há trailer (o player só carrega
  ao clicar).

## Restrições

- Chamada ao TMDB no **servidor** (região BR, pt-BR), como o resto.
- Embed de terceiros (YouTube) — aceitável; é o caminho padrão e grátis.
- Construir sobre a `main` atual (já em produção na Vercel).

## Abordagem (escolhida: A)

Botão → modal, igual no detalhe e no hero. *Rejeitada:* trailer tocando
sozinho no fundo do hero (estilo Netflix) — autoplay bloqueado no celular,
mais pesado e frágil; não compensa agora.

## Decisões de "como" (minhas, salvo indicação)

- Novo método no cliente TMDB: `getTrailer(media, id): Promise<string | null>`
  — devolve a **key do YouTube** do melhor trailer, ou `null`. Tenta pt-BR e
  cai para um conjunto sem filtro de idioma se preciso.
- Componente cliente reutilizável `TrailerButton({ youtubeKey, variant })` —
  botão + modal com `<iframe>` do `youtube-nocookie`. `variant` ajusta o
  visual (destaque no hero, secundário no detalhe). Não renderiza nada se
  `youtubeKey` for null.
- **Detalhe:** `getTrailer` entra no `Promise.all` da página; botão ao lado do
  controle de lista.
- **Hero:** a home busca o trailer do item em destaque e passa a key ao
  `TrailerButton`.

## A cargo do builder

- Critério fino de desempate entre vídeos e como combinar as chamadas de
  idioma (uma com pt-BR + fallback, ou `append_to_response`).
- Estilo exato do modal e a posição precisa do botão em cada tela.
- Parâmetros do embed (autoplay ao abrir, etc.).
