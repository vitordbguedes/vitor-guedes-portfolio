# Portfólio Vitor Guedes · guia para o Claude

Site estático publicado pelo GitHub Pages a partir da branch `main`:
https://vitordbguedes.github.io/vitor-guedes-portfolio/

## Como o site é gerado

- Fontes em `src/`. O site publicado (`index.html`, `assets/`) é gerado por `python3 src/build.py`, que escreve na raiz do repositório.
- Nunca edite `index.html`, `assets/css/styles.css`, `assets/js/app.js`, `assets/js/pet.js` ou `assets/js/i18n.js` à mão: edite em `src/` e rode o build.
- Imagens e fontes ficam direto em `assets/img` e `assets/fonts` (o build não mexe nelas, só copia as `vesper-*.webp`).
- Cache-bust: constante `V` em `src/build.py`. Troque a cada publicação.

### Arquivos de `src/`

| Arquivo | O que é |
|---|---|
| `index.tpl.html` | Template. Textos entram por `data-i18n`, `data-ix`, `data-list`, `data-chips`, `data-i18n-attr="atributo|chave"`. O build preenche em PT. |
| `styles.css` | CSS do site. `pet.css` é concatenado no fim. |
| `app.js` | Toda a interação (hero 3D, cases, FlightS animado, formulário de e-mail, troca de idioma). Expõe `window.__T(chave)`. |
| `pet.html` / `pet.css` / `pet.js` | A pet Vesper (será substituída pelo assistente de IA). |
| `old_pt.py`, `old_en.py`, `old_es.py` | Base de conteúdo antiga. |
| `content_v3.py` | Camada v3/v4 (textos atuais PT/EN/ES). |
| `content_it.py`, `content_fr.py` | Italiano e francês, construídos a partir do EN. |
| `content_v5.py` | Última camada (sobre mim, cursos por país, textos da pet). |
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

## Roadmap "Parte 1" (pedido de 04/12/2026)

1. FlightS funcionando de verdade: formulário (origem, destino, datas, horários, cias, faixa de preço, @ do Telegram) e alertas no Telegram. Pode ser site independente.
2. ANT como plataforma única (Trust, Nest, Align) em modo simulação com IA real, estilo Buzzmonitor. Dentro do portfólio.
3. Plataforma de referências criativas (nome em aberto): briefing → 5 a 10 referências visuais, votação e perguntas de refinamento estilo Akinator. Pode ser site independente.
4. Quiz de cápsulas como minigame dentro do portfólio: rápido 7, médio 13, completo 20 perguntas, cápsulas 3D realistas e animação do café acompanhando as perguntas.
5. Trocar a Vesper por um assistente de IA (mini chat) que só responde sobre o Vitor, cases e projetos, com banco de perguntas prontas.
6. Animações mais fluidas e 3D, iguais no desktop e no mobile (iOS, Android, tablets, todos os navegadores). Anel do hero em 3D também no mobile. Nome do hero não pode cortar no mobile.
7. Títulos com "seleção de texto" que acompanha a rolagem (como arrastar o cursor no Docs), em todos os títulos.
8. Texto mais business e vendável, com narrativa em 3 blocos. Cores dos cards de resultados padronizadas (sem o "+213%" azul solto nem o primeiro card escuro sem motivo).
