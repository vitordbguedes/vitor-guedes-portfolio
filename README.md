# Portfólio de Vitor Guedes

Código do site [vitordbguedes.github.io/vitor-guedes-portfolio](https://vitordbguedes.github.io/vitor-guedes-portfolio/): cinco cases com resultado medido e nove projetos de IA, em português, inglês, espanhol, italiano e francês.

O site é HTML estático, gerado por um script em Python a partir de textos em YAML. Não há framework no navegador: a página carrega uma folha de estilo, uma fonte e um arquivo pequeno de JavaScript, e pode ser lida por inteiro sem ele.

## Estrutura

| Pasta | O que tem |
|---|---|
| `site/conteudo/` | Todos os textos. Um arquivo por idioma (`pt.yml`, `en.yml`, `es.yml`, `it.yml`, `fr.yml`), `comum.yml` com o que não muda entre idiomas (endereços, números dos gráficos, lista de projetos) e `fatos*.yml` com a base de fatos |
| `site/modelos/` | Modelos em Jinja2: página inicial, página de case, figuras e página de erro |
| `site/estilos/`, `site/scripts/` | CSS e JavaScript |
| `site/imagens/`, `site/projetos/`, `site/fontes/` | Fotos, telas dos projetos e fonte |
| `site/construir.py` | O gerador |
| `site/ferramentas/` | Geram as imagens de compartilhamento e o PDF, um por idioma |
| `testes/` | Testes de texto, de página e de navegador |
| `index.html`, `cases/`, `en/`, `es/`, `it/`, `fr/`, `assets/`, `dados/` | O site gerado, que o GitHub Pages publica. Não se edita à mão |
| `flights/`, `refs/`, `api/` | Primeiras versões do FlightS e do crIAtiva e o back-end delas. Cada projeto está migrando para o próprio repositório |

## Gerar

```sh
pip install -r site/requisitos.txt
python3 site/construir.py                        # escreve na raiz do repositório
python3 site/construir.py --destino /tmp/site    # escreve em outra pasta
```

## Conferir

```sh
python3 -m unittest discover -s testes

npm install --no-save playwright && npx playwright install chromium
python3 site/construir.py --destino /tmp/site && node testes/navegador.mjs /tmp/site
```

Os testes rodam a cada mudança no GitHub Actions. Eles garantem que:

- as cinco línguas têm as mesmas seções, os mesmos números e as mesmas notas;
- todo link interno, toda imagem e toda âncora existem;
- nenhuma página rola para o lado entre 320 e 1920 px;
- o formulário valida, envia uma vez e, quando o envio falha, guarda o texto e oferece o e-mail pronto;
- os endereços que já circularam (`?lang=en`, `#case-01`) continuam levando à página certa;
- o que está publicado é exatamente o que o gerador produz.

## Números

Cada resultado aponta para uma nota com fonte, período e limite. Os mesmos fatos saem em [`dados/portfolio.json`](dados/portfolio.json), com fonte e estado (medido, declarado ou protótipo), para que o Bit, o assistente do portfólio, e qualquer outro leitor automático respondam sem inventar.

## Autoria

Estratégia, textos, números e decisões são de Vitor Guedes. O código foi construído com Claude Code. A fonte é a Mona Sans, do GitHub, sob a licença em `site/fontes/OFL.txt`.
