# Portfólio Vitor Guedes · guia para o Claude

Site estático publicado pelo GitHub Pages a partir da branch `main`:
https://vitordbguedes.github.io/vitor-guedes-portfolio/

## Como o site é gerado

- Fontes em `site/`. O site publicado (`index.html`, `404.html`, `sitemap.xml`, `cases/`, `en/`, `es/`, `it/`, `fr/`, `dados/` e os arquivos de `assets/`) é gerado por `python3 site/construir.py`, que escreve na raiz do repositório.
- Nunca edite o que é gerado: edite em `site/` e rode o gerador. O CI da `main` falha se os dois não baterem.
- O cache se renova sozinho: a versão nos endereços é um resumo do CSS, do JS e das respostas do Bit.

| Arquivo | O que é |
|---|---|
| `site/conteudo/<idioma>.yml` | Todos os textos de um idioma. `[n:chave]` no texto vira a chamada da nota |
| `site/conteudo/comum.yml` | O que não muda entre idiomas: contatos, valores dos gráficos, cases, projetos (estado, dados, stack, `site`, `repo`, `jogo`), endereços antigos |
| `site/scripts/bit.js` | Desenho e painel do robô do site. A conversa vem de `p/bit/motor.js` e dos fatos em `p/bit/bases/vitor.json`, entregues pelo repositório `bit`; ao trocar `p/bit/`, confira se o link do WhatsApp passa por `whatsapp/` |
| `site/conteudo/fatos.yml` e `fatos-<idioma>.yml` | Base de fatos do Bit, publicada em `dados/portfolio.json`. Os ids não mudam |
| `site/conteudo/bit.yml` e `bit-<idioma>.yml` | Perguntas e respostas do robô do canto da tela (`site/scripts/bit.js`, `site/estilos/bit.css`), só sobre carreira e formação, publicadas em `dados/bit-<idioma>.json`. `bit.yml` tem os temas, os links de cada resposta e para onde mandar o que não é carreira. Sem API nem modelo: o que não está no banco vira convite para os contatos. Item novo entra nas 5 línguas com o mesmo id |
| `site/modelos/` | Jinja2. `campo.js` desenha os 762 quadros e vai dentro da página |
| `site/projetos/<id>.webp` | Tela do projeto, 1600 x 1000. Sem o arquivo, o projeto aparece só com texto |
| `site/ferramentas/` | `imagens.mjs` (imagens de compartilhamento e quadro da abertura), `filmes.mjs` (filmes 3D dos cases) e `pdf.mjs` (`Vitor-Guedes-Portfolio.pdf`, um por idioma: PT na raiz, os outros em `en/`, `es/`, `it/` e `fr/`). O gerador não refaz nenhum deles: rode de novo quando os textos mudarem |

**Ligar um projeto:** preencha `site` e `repo` em `comum.yml`, ponha a tela em `site/projetos/`, gere e publique. Enquanto o projeto não tem Pages próprio, o build conferido pode ficar em `p/<slug>/`.

**Desenho (decisão de Vitor em 28/12/2026):** fundo quase preto, texto branco quente, laranja só para resultado e destaque, cinza para o "antes", degradê granulado. Experiência e Liderança em papel claro. Tema único. Fonte Mona Sans; setas são SVG. O PDF tem o mesmo visual do site: `pdf.mjs` fotografa as cenas 3D e monta páginas A4 com `pdf.css`; a página que passa do tamanho encolhe até caber. Fotos de Vitor: só a do TCC. Logos sempre ao lado do nome da instituição, nunca em faixa separada.

**3D:** `site/scripts/cena-*.js` (three.js local, carregado por `cenas.js` só quando a cena chega perto da tela): abertura, resultados, frentes e processo. Sem WebGL entra a imagem parada, e movimento reduzido é respeitado. Os filmes dos cases ficam em `site/filmes/` e saem de `site/ferramentas/filmes.mjs`: são animações autorais, não peças dos clientes.

**Selo:** `© 2026 Vitor Guedes. Todos os direitos reservados.` e o símbolo VG em toda página, case e projeto.

**Malha (29/12/2026):** uma só no site todo: nome em 1/3, texto em 2/3 (`--malha`), linha fina por cima de cada seção, tudo alinhado à esquerda. Justificado só em coluna longa (Sobre e texto dos cases). Foto do TCC sempre em cor.

**Foco dos textos (Vitor, 29/12/2026):** tech, IA, MarTech, business, data, produto, operações e estratégia. Não direcionar para CRM, copy ou branding (ficam só nos cargos, que são fatos). Título da abertura em inglês nas 5 línguas. Impacto logo de cara, sem repetir frase ao longo da página. No Sobre, "Sou Vitor", sem sobrenome. Na Agência Farol, 9 clientes vem antes dos 8 integrantes.

**Antes de publicar:** `python3 -m unittest discover -s testes` e `node testes/navegador.mjs <pasta>`.

## Idiomas

PT (raiz), EN, ES, IT e FR, cada um com páginas próprias. A escolha fica em `localStorage vg-lang`, que os sites dos projetos também leem, e `?lang=xx` continua valendo.
Toda mudança de texto vale para as 5 línguas. Os testes conferem chaves, números e notas.

## Regras de conteúdo (não quebrar)

- Escrita: direta, sem enrolação, sem cara de IA, em primeira pessoa. Não inventar fatos, números, ações ou entregas.
- Nada de "monitor", "tutor" (nem em IT/FR), "trainee" ou "Vamos Trabalhar".
- Sem "São Paulo", sem "Publicitário formado", sem "português nativo" na versão PT. TCC e UNIJORGE só na seção Ensino. Sem nome do orientador do TCC.
- A empresa atual aparece só como "Camila", sem sobrenome e sem nome de cliente.
- Smart Fit: "60 pontos percentuais" (nunca "60%" nem "p.p."), 762 unidades (ou "700+"), "Olimpíadas de Paris 2024", nada de mascote Ginga, rostos ocultos.
- McDonald's × Sabrina Carpenter × GRAMMYs: 6 indicações, fora do escopo do time dele, ~490 comentários não são resultado dele, "trendjacking". Sem fotos da Sabrina nem imagem oficial de marca.
- ANT: "MVPs em desenvolvimento", dados simulados sempre rotulados. Quiz de cápsulas: sem vínculo com nenhuma marca (nada de Nestlé, Dolce Gusto, Nescafé, Moça etc.).
- Ferramentas que NÃO podem aparecer: Cursor, v0, Bolt, Replit, Make, Zapier, Databricks, GPT e FastAPI. Tecnologia só entra se estiver no código do projeto citado: SQL e PostgreSQL só no Contraprova.
- Prêmio Prisma: 08/2025 a 11/2025. Hoje são 20 projetos próprios. Não citar data de fim na Camila.
- Cold Crew fora. Elife 04/2024–01/2025. Repositório do FlightS é privado ("em ajustes").
- Agência Farol: agência de comunicação e marketing fundada por Vitor e mais sete colegas no primeiro semestre da faculdade; de 02/2023 a 11/2026; Vitor foi cofundador e líder; a agência se apoiava em IA generativa (pesquisa, conteúdo, copy, edição, dados, formulários, Claude Code). Exemplos e resultados virão do Vitor.
- Não usar fotos de figuras públicas nem imagens oficiais de marcas achadas na web.

## Publicação

- Commits como `Claude <noreply@anthropic.com>`. Push direto na `main` publica (GitHub Pages).
- Nunca commitar chaves de API, tokens ou senhas. Segredos ficam nos Secrets do GitHub / do provedor do back-end.
- **Telefone (Vitor, 29/12/2026):** o número não é público e nunca aparece escrito em página, PDF, dados ou Bit. Só há o botão do WhatsApp, que passa por `whatsapp/` (número em `comum.yml`, `contato.whatsapp`, um lugar só). Vai virar um número comercial.
- Formulário de e-mail: FormSubmit (`https://formsubmit.co/ajax/vitordbguedes@gmail.com`), precisa de ativação no Gmail do Vitor.

## FlightS e crIAtiva, primeiras versões, e API

- `flights/` e `refs/` são sites estáticos à parte (não passam pelo gerador) e usam as fontes Geist e Instrument Serif de `assets/fonts` e o `assets/js/api-config.js`. Saem daqui quando o site novo de cada um estiver no ar, com redirecionamento.
- `flights/`: `index.html`, `style.css`, `app.js` (textos nas 5 línguas dentro do próprio `app.js`), `airports.json` (OurAirports filtrado), `vendor/qrcode.min.js`. Lê o idioma de `?lang=` ou `localStorage vg-lang` (o mesmo do portfólio).
- `api/` é o Worker `vitor-api` na Cloudflare (`api/src/index.js`, `api/wrangler.toml`). Rotas: `/health`, `POST /chat` (Bit; acha sozinho o modelo Gemini Flash mais novo, ou use a var `GEMINI_MODEL`; 30 msgs/IP/dia e `CHAT_DAILY_CAP`), `POST /flights/alerts`, `GET /flights/alerts/:id`, `POST /flights/search`, `/flights/budget`, `POST /tg/webhook`, `/tg/setup?key=`. Cron 2x/dia. KV `KV` (alertas `al:` 40 dias, `chat:` 60 dias, cache `sc:` 6 h).
- Telegram não permite bot puxar conversa por @: o alerta é ativado pelo link `t.me/<bot>?start=<código>` (ou QR).
- Cota SerpApi grátis (250/mês): `DAILY_SEARCH_BUDGET` 8 e `MONTHLY_SEARCH_BUDGET` 240 no `wrangler.toml`.
- Deploy: `.github/workflows/api.yml` roda `api/ci-deploy.mjs` em push que toque `api/**`, ou manualmente (Actions → api → Run workflow). Ele cria o KV, publica, sobe os Secrets, liga o webhook do bot e grava a URL em `assets/js/api-config.js` (`window.VG_API`). Sem `CLOUDFLARE_API_TOKEN` nos Secrets, o job só avisa e termina.
- Secrets esperados: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TELEGRAM_BOT_TOKEN`, `SERPAPI_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`.

## Projetos de IA (decisão de Vitor em 27/12/2026)

Cada projeto tem repositório público e site próprios: `contraprova`, `projeto-ant`, `pulse`, `comer-fora-ia` (A mesa compartilhada), `isca`, `quiz-de-capsulas`, `flights`, `bit` e `criativa`. O portfólio resume e aponta. O código antigo do ANT, do quiz e do assistente está no histórico deste repositório, antes de 27/12/2026 (pasta `src/`).
A base de conhecimento em `api/src/kb.js` é a última gerada pelo site antigo.

## Pedidos de Vitor em 29/12/2026, à tarde

- **Nome completo** só no rodapé (logo e copyright), no título da aba (na página inicial, só o nome) e nas imagens de compartilhamento. No topo e nos cases fica só o símbolo; no Bit, "Vitor".
- **Símbolo:** disco com o V vazado e o G na barra da direita. O desenho está em `site/modelos/icones.html` e `site/imagens/icone.svg`.
- **Como eu construo:** `cena-processo.js` tem uma figura por etapa, e a volta inteira dura 11 s (tempos em `site.js` e `site.css`).
- **Formação:** "Bacharelado em Publicidade e Propaganda" em uma linha, universidade e "2023 — 2026" na de baixo. É o único travessão do site.
- **Logos de instituições:** PNG recortado, sem caixa branca.
- **Bit:** sem subtítulo nem nota; abre com "Oi! Eu sou o Bit, assistente do Vitor." (`ui.ola`) e o convite do motor.
- **Teste no card:** o campo `teste` em `comum.yml` leva à parte do projeto que aceita os dados de quem visita; o texto do botão fica em `projetos.testes`, nas cinco línguas.
- **`p/`:** só `bit`, `contraprova`, `isca` e `pulse` têm build ali. As outras pastas redirecionam para o endereço próprio do projeto.
- **Barra de atalhos:** fechada, é só o disco da logo, no canto esquerdo, dentro da margem (nunca sobre o texto); com o ponteiro (ou o foco do teclado) ela se estende para a direita sem tirar a logo do lugar, e o clique leva ao início. Em tela estreita ou de toque, o disco abre a gaveta.
- **Celular:** tudo o que existe no computador existe em pé e deitado, sem rolagem lateral. Ao descer a página, a logo e o Bit saem da frente (classe `desce` no `html`) e voltam ao subir. Em pé (até 700 px), os resultados viram estante: uma prateleira por par, na altura do texto ao lado. Deitado (até 500 px de altura), texto e cena ficam lado a lado. `:has()` nunca entra em lista com outro seletor, e `dvh`/`svh` sempre têm `vh` antes.
- **Logo:** duas peças planas em um disco. A massa sugere o G, e o V é o vão entre ela e a cunha. Os arquivos para os projetos são os mesmos da pasta `selo/` do projeto.
