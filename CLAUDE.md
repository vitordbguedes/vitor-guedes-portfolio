# Portfólio Vitor Guedes · guia para o Claude

Site estático publicado pelo GitHub Pages a partir da branch `main`:
https://vitordbguedes.github.io/vitor-guedes-portfolio/

## Como o site é gerado

- Fontes em `src/`. O site publicado (`index.html`, `assets/`) é gerado por `python3 src/build.py`, que escreve na raiz do repositório.
- Nunca edite `index.html`, `assets/css/styles.css`, `assets/js/app.js`, `assets/js/i18n.js`, `assets/js/quiz*.js`, `assets/js/assistant*.js` ou `api/src/kb.js` à mão: edite em `src/` e rode o build.
- Imagens e fontes ficam direto em `assets/img` e `assets/fonts` (o build não mexe nelas).
- Cache-bust: constante `V` em `src/build.py`. Troque a cada publicação.

### Arquivos de `src/`

| Arquivo | O que é |
|---|---|
| `index.tpl.html` | Template. Textos entram por `data-i18n`, `data-ix`, `data-list`, `data-chips`, `data-i18n-attr="atributo|chave"`. O build preenche em PT. |
| `styles.css` | CSS do site. `quiz.css` e `assistant.css` são concatenados no fim. |
| `app.js` | Toda a interação (hero 3D, cases, FlightS animado, formulário de e-mail, troca de idioma). Expõe `window.__T(chave)`. |
| `quiz.js`, `quiz3d.js`, `quiz.css`, `quiz_data.py` | Quiz de Cápsulas (minigame sem marca, three.js em `assets/js/vendor/`). Abre com `window.__openQuiz(modo)` ou qualquer `[data-quiz]`. |
| `ant.js`, `ant.css`, `ant_data.py`, `antboot.js` | ANT, a plataforma de simulação (overlay dentro do portfólio, carregada sob demanda por `antboot.js` ao clicar em qualquer `[data-ant]` ou via `window.__openANT()`). Motor determinístico com semente; a IA (Claude, `POST /ant/calibrate` e `/ant/write`) só escolhe parâmetros de listas fechadas e escreve textos a partir de números já calculados. Sem API, usa regras e modelos prontos. Textos nas 5 línguas em `ant_data.py`. |
| `assistant.js`, `assistant.css`, `assistant_data.py` | Bit, o assistente (robô no canto). Perguntas prontas respondem local; perguntas livres vão para `POST /chat` (Gemini) quando a API está no ar. O build gera `assets/js/assistant-data.js` e `api/src/kb.js` (base de conhecimento = textos do site + respostas prontas). |
| `old_pt.py`, `old_en.py`, `old_es.py` | Base de conteúdo antiga. |
| `content_v3.py` | Camada v3/v4 (textos atuais PT/EN/ES). |
| `content_it.py`, `content_fr.py` | Italiano e francês, construídos a partir do EN. |
| `content_v5.py` | Camada v5 (sobre mim, cursos por país). |
| `content_v6.py` | Camada v6 (Agência Farol, atos dos números, quiz, botão do FlightS). |
| `content.py` | Junta as camadas e exporta `PT, EN, ES, IT, FR`. |

O build confere se as 5 línguas têm exatamente as mesmas chaves (`diff set()` no fim). Toda chave nova entra nas 5.

## Idiomas

PT (padrão), EN, ES, IT, FR. Botões no menu e no menu do celular. `?lang=xx` e `localStorage vg-lang`.
Toda mudança de texto vale para as 5 línguas, inclusive nos produtos (FlightS, ANT, referências, quiz, assistente).

## Regras de conteúdo (não quebrar)

- Escrita: direta, sem enrolação, sem cara de IA, em primeira pessoa. Não inventar fatos, números, ações ou entregas.
- Nada de "monitor", "tutor" (nem em IT/FR), "trainee" ou "Vamos Trabalhar".
- Sem "São Paulo", sem "Publicitário formado", sem "português nativo" na versão PT. TCC e UNIJORGE só na seção Ensino. Sem nome do orientador do TCC.
- Smart Fit: "60 pontos percentuais" (nunca "60%" nem "p.p."), 762 unidades (ou "700+"), "Olimpíadas de Paris 2024", nada de mascote Ginga, rostos ocultos.
- McDonald's × Sabrina Carpenter × GRAMMYs: 6 indicações, fora do escopo do time dele, ~490 comentários não são resultado dele, "trendjacking". Sem fotos da Sabrina nem imagem oficial de marca.
- ANT: "MVPs em desenvolvimento", dados simulados sempre rotulados. Quiz de cápsulas: sem vínculo com nenhuma marca (nada de Nestlé, Dolce Gusto, Nescafé, Moça etc.).
- Ferramentas que NÃO podem aparecer: Cursor, v0, Bolt, Replit, Make, Zapier.
- Cold Crew fora. Elife 04/2024–01/2025. Repositório do FlightS é privado ("em ajustes").
- Agência Farol: agência de comunicação e marketing fundada por Vitor e mais sete colegas no primeiro semestre da faculdade; Vitor é cofundador e líder; a agência se apoia em IA generativa (pesquisa, conteúdo, copy, edição, dados, formulários, Claude Code). Exemplos e resultados virão do Vitor.
- Não usar fotos de figuras públicas nem imagens oficiais de marcas achadas na web.

## Publicação

- Commits como `Claude <noreply@anthropic.com>`. Push direto na `main` publica (GitHub Pages).
- Nunca commitar chaves de API, tokens ou senhas. Segredos ficam nos Secrets do GitHub / do provedor do back-end.
- Formulário de e-mail: FormSubmit (`https://formsubmit.co/ajax/vitordbguedes@gmail.com`), precisa de ativação no Gmail do Vitor.

## FlightS (plataforma) e API

- `flights/` é um site estático à parte (não passa pelo build): `index.html`, `style.css`, `app.js` (textos nas 5 línguas dentro do próprio `app.js`), `airports.json` (OurAirports filtrado), `vendor/qrcode.min.js`. Lê o idioma de `?lang=` ou `localStorage vg-lang` (o mesmo do portfólio).
- `api/` é o Worker `vitor-api` na Cloudflare (`api/src/index.js`, `api/wrangler.toml`). Rotas: `/health`, `POST /chat` (Bit; acha sozinho o modelo Gemini Flash mais novo, ou use a var `GEMINI_MODEL`; 30 msgs/IP/dia e `CHAT_DAILY_CAP`), `POST /flights/alerts`, `GET /flights/alerts/:id`, `POST /flights/search`, `/flights/budget`, `POST /tg/webhook`, `/tg/setup?key=`. Cron 2x/dia. KV `KV` (alertas `al:` 40 dias, `chat:` 60 dias, cache `sc:` 6 h).
- Telegram não permite bot puxar conversa por @: o alerta é ativado pelo link `t.me/<bot>?start=<código>` (ou QR).
- Cota SerpApi grátis (250/mês): `DAILY_SEARCH_BUDGET` 8 e `MONTHLY_SEARCH_BUDGET` 240 no `wrangler.toml`.
- Deploy: `.github/workflows/api.yml` roda `api/ci-deploy.mjs` em push que toque `api/**`, ou manualmente (Actions → api → Run workflow). Ele cria o KV, publica, sobe os Secrets, liga o webhook do bot e grava a URL em `assets/js/api-config.js` (`window.VG_API`). Sem `CLOUDFLARE_API_TOKEN` nos Secrets, o job só avisa e termina.
- Secrets esperados: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TELEGRAM_BOT_TOKEN`, `SERPAPI_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY`.

## ANT (plataforma de simulação)

- Dentro do portfólio (overlay `.ant`, CSS em `assets/css/ant.css`). Cadastro da empresa (nome, setor, porte, objetivo, canais, situação, números e relatório em texto) → 70 dias de histórico simulado → operação rodando dia a dia (1×, 2×, 4×).
- Módulos: Visão geral, Nest (detração, causa raiz, canais, menções simuladas), Align (campanhas, caminho crítico, score com fórmula aberta, simulador de atraso), Trust (fila de recomendações com fonte, placar de acerto, modo comitê), Time (carga e energia por pessoa). Eventos de crise com decisões que custam orçamento e mexem no motor.
- Cuidado com nomes de classe: o portfólio já usa `.top` (cabeçalho fixo). Tudo do ANT começa com `a-`.
- Selo "Dados simulados" fica sempre visível.

## Referências Criativas (plataforma)

- `refs/` é outro site estático à parte (`index.html`, `style.css`, `app.js` com as 5 línguas). Nome da marca provisório: "Refs".
- Back-end: `POST /refs/plan` (Claude lê o briefing e devolve direção, paleta, palavras-chave e buscas; Pexels → Unsplash → Openverse trazem as imagens, cache de 7 dias no KV), `POST /refs/ask` (pergunta de refinamento estilo Akinator), `POST /refs/used` (aviso de uso exigido pelo Unsplash). Modelo em `CLAUDE_MODEL` no `wrangler.toml`.
- Sem `ANTHROPIC_API_KEY`, o site mostra "em ativação" e oferece atalhos para Pinterest, Behance, Savee e Dribbble.
- Crédito ao autor é obrigatório em cada imagem (Pexels/Unsplash) e a licença aparece nas do Openverse.

## Roadmap "Parte 1" (pedido de 04/12/2026)

1. FlightS funcionando de verdade: formulário (origem, destino, datas, horários, cias, faixa de preço, @ do Telegram) e alertas no Telegram. Pode ser site independente.
2. ANT como plataforma única (Trust, Nest, Align) em modo simulação com IA real, estilo Buzzmonitor. Dentro do portfólio.
3. Plataforma de referências criativas (nome em aberto): briefing → 5 a 10 referências visuais, votação e perguntas de refinamento estilo Akinator. Pode ser site independente.
4. Quiz de cápsulas como minigame dentro do portfólio: rápido 7, médio 13, completo 20 perguntas, cápsulas 3D realistas e animação do café acompanhando as perguntas.
5. Trocar a Vesper por um assistente de IA (mini chat) que só responde sobre o Vitor, cases e projetos, com banco de perguntas prontas.
6. Animações mais fluidas e 3D, iguais no desktop e no mobile (iOS, Android, tablets, todos os navegadores). Anel do hero em 3D também no mobile. Nome do hero não pode cortar no mobile.
7. Títulos com "seleção de texto" que acompanha a rolagem (como arrastar o cursor no Docs), em todos os títulos.
8. Texto mais business e vendável, com narrativa em 3 blocos. Cores dos cards de resultados padronizadas (sem o "+213%" azul solto nem o primeiro card escuro sem motivo).
