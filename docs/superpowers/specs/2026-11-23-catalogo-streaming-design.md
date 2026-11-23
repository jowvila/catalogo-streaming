# Catálogo de Streaming — Documento de Design

Data: 2026-11-23
Status: aprovado

> **Atualização de escopo (2026-11-23):** por decisão do autor, a primeira
> versão é **apenas catálogo/listagem** — navegar filmes e séries e ver onde
> assistir no Brasil. **Contas, login (e-mail/Google), listas pessoais, notas e
> banco de dados ficam para uma versão futura** (motivo: foco em aprendizado,
> sem a complexidade de banco agora). Uma primeira implementação com Supabase +
> login existe no histórico do git (commits de6b4a3..4305152) para retomada
> futura. As seções abaixo descrevem a visão completa; o que for de conta/lista
> está adiado.

## Intenção e o porquê

Um site onde a pessoa cria uma conta, navega por um catálogo de **filmes e
séries** e descobre **em qual streaming cada título está disponível no
Brasil** (Netflix, Prime Video, Disney+, Max, etc.). Além de descobrir, a
pessoa mantém **listas pessoais de acompanhamento**: o que quer assistir, o
que está assistindo e o que já assistiu, podendo dar uma nota ao que
concluiu.

É um **projeto pessoal e de aprendizado**. O valor não é só o app pronto, é
também aprender a construir uma aplicação web moderna de verdade: front-end,
autenticação, banco de dados na nuvem e integração com uma API externa.

A motivação do usuário: ter um lugar único para ver onde um título está
disponível e organizar o que pretende ver — algo entre descoberta e
"diário" pessoal de filmes e séries.

## Objetivos (o que precisa funcionar)

- Criar conta e fazer login (cada usuário tem suas próprias listas).
- **Navegar/pesquisar o catálogo sem precisar de conta** — catálogo e busca
  são públicos; a conta serve para salvar as listas pessoais.
- Navegar/descobrir filmes e séries (populares, busca por nome).
- Ver, para cada título, **onde assistir no Brasil** via assinatura de
  streaming (dados do TMDB/JustWatch).
- Marcar um título em uma das listas: **Quero assistir**, **Assistindo**,
  **Já assisti**.
- Dar uma **nota (1 a 5 estrelas)** aos títulos marcados como "Já assisti".
  A nota é **opcional** e permanece guardada se o título mudar de estado.
- Poder marcar **qualquer título** nas listas, mesmo que ele não esteja em
  nenhum streaming por assinatura no Brasil — nesse caso a tela mostra
  "indisponível no Brasil por assinatura".
- Ver e gerenciar as próprias listas.
- Funcionar bem em **qualquer tela** (celular, tablet, computador) —
  site responsivo.

## Não-objetivos (fora do escopo desta versão)

- **App nativo** de celular (Play Store / App Store). Fica só web por agora.
- **Acompanhamento por temporada/episódio** de séries — a série é tratada
  como um todo. Pode ser adicionado depois.
- Mostrar opções de **aluguel/compra** avulsa — o foco é disponibilidade por
  **assinatura** (streaming "flatrate"). (Aluguel/compra é uma extensão
  possível depois.)
- Recursos sociais (seguir amigos, compartilhar listas, comentários).
- Recomendações personalizadas por algoritmo.
- Suporte a múltiplos países/regiões — fixo em **Brasil** nesta versão.

## Anti-objetivos (o que seria fracasso mesmo "funcionando")

- A informação de "onde assistir" estar **errada ou desatualizada** a ponto
  de a pessoa não confiar — é o coração do app. Por isso a disponibilidade é
  buscada **ao vivo** no TMDB a cada visualização (ver "decisões de como"),
  aceitando um pequeno atraso de carregamento em troca de estar sempre
  correta.
- Ficar **lento** ou travar ao navegar pelo catálogo.
- A pessoa marcar coisas nas listas e **perder** esses dados.

## Restrições

- **TMDB** é a fonte dos dados de catálogo e de disponibilidade. Exige uma
  **chave de API gratuita** (conta de desenvolvedor no TMDB).
- Os dados de "onde assistir" do TMDB vêm do **JustWatch**. O TMDB exige
  **atribuição ao JustWatch** quando esses dados são exibidos (ex.: logo/
  texto "Fonte de disponibilidade: JustWatch"). O builder deve conferir e
  cumprir os termos de uso vigentes do TMDB sobre atribuição e cache.
- A **chave do TMDB não pode ficar exposta no navegador** — as chamadas ao
  TMDB passam por código de servidor.
- Projeto de aprendizado: priorizar **camadas gratuitas** e ferramentas bem
  documentadas; não otimizar para escala nem para requisitos pesados de
  segurança/compliance.

## Abordagens consideradas

**A) Next.js + Supabase — ESCOLHIDA.**
Next.js (React) atua como front-end e como uma fina camada de servidor, onde
a chave do TMDB fica protegida e as chamadas ao TMDB acontecem. Supabase
fornece **autenticação** (e-mail + Google) e **banco de dados Postgres** para
as listas dos usuários. Deploy gratuito na Vercel. Um único código entrega o
site responsivo.
*Troca:* stack moderno e muito documentado (bom para aprender e para
portfólio), com uma curva inicial para entender a divisão servidor × cliente.

**B) React puro (Vite) + Firebase/Supabase.**
App só de navegador; login e banco prontos via SDK no cliente.
*Por que não:* a chave do TMDB fica exposta ou exige remendo para escondê-la,
e ensina menos sobre a camada de servidor.

**C) Front-end separado + back-end próprio (Node ou Python).**
Servidor de API construído à mão (login, banco, ponte com o TMDB) + site à
parte.
*Por que não:* é o que mais ensina "por baixo dos panos", mas é o mais
trabalhoso, com mais peças para montar e publicar — peso demais para o
objetivo de aprendizado agora.

## Decisões de "como" já tomadas

- **Plataforma:** site web responsivo. Sem app nativo.
- **Stack:** Next.js (React) + Supabase (Auth + Postgres). Deploy na Vercel.
- **Acesso:** catálogo e busca **públicos** (sem login); conta exigida apenas
  para criar/usar as listas pessoais. Rotas de catálogo públicas, rotas de
  listas protegidas por autenticação.
- **Frescor da disponibilidade:** busca **ao vivo** no TMDB a cada
  visualização, sem subsistema de cache/sincronização persistente. Pode-se
  usar cache de pouquíssima duração apenas para não repetir a mesma chamada
  numa única navegação, respeitando os termos do TMDB/JustWatch.
- **Títulos sem streaming no BR:** podem ser marcados nas listas; a tela
  indica "indisponível no Brasil por assinatura".
- **Nota:** opcional nos "Já assisti"; preservada ao mudar de estado.
- **Login:** e-mail/senha **e** Google. *(Decisão do autor na conversa:
  contas individuais; os provedores específicos são sugestão do assistente —
  ver "a cargo do builder".)*
- **Região de disponibilidade:** Brasil (`watch_region=BR`). *(Assumido pelo
  assistente, não contestado pelo autor.)*
- **Tipos de conteúdo:** filmes e séries.
- **Disponibilidade exibida:** apenas assinatura/streaming (flatrate).
- **Listas/estados:** Quero assistir, Assistindo, Já assisti.
- **Nota:** 1 a 5 estrelas, aplicável aos "Já assisti".
- **Séries:** tratadas como um todo (sem temporada/episódio).

## A cargo do builder (decisões menores)

- **Esquema do banco** para usuários e itens de lista (ex.: tabela de itens
  com `user_id`, `tmdb_id`, `media_type` filme/série, `status`, `rating`,
  carimbos de data). Decidir o modelo exato.
- **Como consultar o TMDB** para cada necessidade: endpoints de
  descoberta/busca, `discover` com `with_watch_providers`/`watch_region`,
  e `.../watch/providers` para a tela de detalhe. Escolher e combinar.
- **UX de navegação/descoberta:** quais seções na home (populares, em alta,
  por gênero), como é a busca, como filtrar por streaming. Partir de algo
  simples (populares + busca) e crescer.
- **Idioma/localização dos dados** do TMDB (ex.: `language=pt-BR`).
- **Design visual** e componentes da interface.
- **Tratamento de imagens** (pôsteres) a partir da base de imagens do TMDB.
- **Cache/atualização** da disponibilidade dentro do que os termos do TMDB
  permitirem.

## Perguntas em aberto para o autor

Resolvidas na revisão (decisões do autor, 2026-11-23):

1. **Catálogo público vs. tudo atrás do login** → catálogo e busca públicos;
   conta só para as listas.
2. **Disponibilidade sempre fresca vs. instantânea** → busca ao vivo a cada
   visualização, aceitando pequeno atraso; sem sistema de sincronização.
3. **Títulos sem streaming por assinatura no BR podem entrar nas listas** →
   sim, com aviso "indisponível no Brasil por assinatura".

Decisão menor tomada pelo assistente: nota opcional em "Já assisti" e
preservada ao mudar de estado.

Nenhuma pergunta em aberto no momento.
