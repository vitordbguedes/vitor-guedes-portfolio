"""O site gerado: links, imagens, títulos, idiomas e base de fatos."""

import json
import re
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "site"))

import construir  # noqa: E402

PASTA = tempfile.TemporaryDirectory()
SITE = Path(PASTA.name)
construir.construir(SITE)
COMUM, _ = construir.carregar()


class Pagina(HTMLParser):
    def __init__(self, arquivo):
        super().__init__()
        self.arquivo = arquivo
        self.ids, self.links, self.imagens, self.titulos, self.metas = [], [], [], [], {}
        self.alternativas, self.canonico, self.lang, self.titulo, self._em = [], "", "", "", ""
        self.feed(arquivo.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, atributos):
        a = dict(atributos)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "html":
            self.lang = a.get("lang", "")
        elif tag == "a":
            self.links.append(a.get("href", ""))
        elif tag == "img":
            self.imagens.append(a)
        elif tag == "meta" and "content" in a:
            self.metas[a.get("name") or a.get("property")] = a["content"]
        elif tag == "link":
            if a.get("rel") == "canonical":
                self.canonico = a["href"]
            elif a.get("rel") == "alternate":
                self.alternativas.append(a.get("hreflang"))
            elif a.get("rel") in ("stylesheet", "icon", "apple-touch-icon", "preload"):
                self.links.append(a["href"])
        elif tag == "script" and a.get("src"):
            self.links.append(a["src"])
        elif re.fullmatch(r"h[1-6]", tag):
            self.titulos.append(int(tag[1]))
        elif tag == "title":
            self._em = "title"

    def handle_data(self, texto):
        if self._em == "title":
            self.titulo += texto

    def handle_endtag(self, tag):
        if tag == self._em:
            self._em = ""


PAGINAS = {a.relative_to(SITE).as_posix(): Pagina(a) for a in SITE.rglob("*.html") if a.parent.name != "whatsapp"}
NORMAIS = {k: p for k, p in PAGINAS.items() if k != "404.html"}


def alvo(pagina, href):
    """Arquivo e âncora para onde um link interno aponta; None quando é externo."""
    base = COMUM["endereco"]
    if href.startswith(base):
        caminho, origem = href[len(base):], SITE
    elif re.match(r"[a-z]+:", href):
        return None
    else:
        caminho, origem = href, pagina.arquivo.parent
    partes = urlsplit(caminho)
    arquivo = (origem / unquote(partes.path)).resolve() if partes.path else pagina.arquivo
    if not partes.path and origem is SITE:
        arquivo = SITE
    if arquivo.is_dir():
        arquivo = arquivo / "index.html"
    return arquivo, partes.fragment


class Links(unittest.TestCase):
    def test_todo_link_interno_existe(self):
        for nome, pagina in PAGINAS.items():
            for href in pagina.links + [i["src"] for i in pagina.imagens]:
                destino = alvo(pagina, href)
                if destino is None:
                    continue
                arquivo, ancora = destino
                relativo = arquivo.relative_to(SITE.resolve()).as_posix()
                # Não saem do gerador, ficam prontos na raiz do repositório: o PDF e os sites dos projetos em p/.
                if relativo.startswith("p/") or arquivo.name == COMUM["pdf"]:
                    arquivo = RAIZ / relativo
                with self.subTest(pagina=nome, link=href):
                    self.assertTrue(arquivo.exists(), "arquivo não existe")
                    if ancora:
                        if relativo.startswith("p/"):  # build de projeto: o id pode nascer no JavaScript
                            pasta = arquivo if arquivo.is_dir() else arquivo.parent
                            fontes = [f for f in pasta.rglob("*") if f.suffix in (".html", ".js")]
                            self.assertTrue(any(ancora in f.read_text(encoding="utf-8") for f in fontes), ancora)
                            continue
                        self.assertIn(ancora, PAGINAS[relativo].ids)

    def test_telefone_so_na_pagina_que_leva_ao_whatsapp(self):
        for arquivo in [*SITE.rglob("*.html"), *(SITE / "dados").glob("*.json")]:
            if arquivo.parent.name != "whatsapp":
                texto = re.sub(r"\D", "", re.sub(r"<(svg|style)[^>]*>.*?</\1>", "", arquivo.read_text(encoding="utf-8"), flags=re.S))
                self.assertNotIn("71981937734", texto, arquivo)

    def test_link_externo_so_com_https(self):
        for nome, pagina in PAGINAS.items():
            for href in pagina.links:
                with self.subTest(pagina=nome, link=href):
                    self.assertFalse(href.startswith("http://"))
                    self.assertTrue(href)

    def test_enderecos_antigos_levam_a_uma_pagina(self):
        for antigo, novo in COMUM["ancoras_antigas"].items():
            caminho, _, ancora = novo.partition("#")
            with self.subTest(antigo=antigo):
                arquivo = f"{caminho}index.html"
                self.assertIn(arquivo, PAGINAS)
                if ancora:
                    self.assertIn(ancora, PAGINAS[arquivo].ids)


class Marcacao(unittest.TestCase):
    def test_ids_unicos(self):
        for nome, pagina in PAGINAS.items():
            with self.subTest(pagina=nome):
                self.assertEqual(len(pagina.ids), len(set(pagina.ids)))

    def test_titulos_em_ordem(self):
        for nome, pagina in PAGINAS.items():
            with self.subTest(pagina=nome):
                self.assertEqual(pagina.titulos.count(1), 1)
                for antes, depois in zip(pagina.titulos, pagina.titulos[1:]):
                    self.assertLessEqual(depois, antes + 1)

    def test_imagens_descritas_e_com_tamanho(self):
        for nome, pagina in PAGINAS.items():
            for imagem in pagina.imagens:
                with self.subTest(pagina=nome, imagem=imagem["src"]):
                    self.assertIn("alt", imagem)
                    self.assertTrue(imagem.get("width") and imagem.get("height"))

    def test_titulo_e_descricao_unicos(self):
        for campo in ("titulo", "descricao"):
            vistos = {}
            for nome, pagina in NORMAIS.items():
                # Na aba da página inicial fica só o nome, nas cinco línguas: o título que se compara é o de compartilhamento.
                texto = pagina.metas["og:title"] if campo == "titulo" else pagina.metas["description"]
                with self.subTest(campo=campo, pagina=nome):
                    self.assertTrue(texto.strip())
                    self.assertNotIn(texto, vistos)
                vistos[texto] = nome

    def test_aba_da_pagina_inicial_tem_so_o_nome(self):
        for nome, pagina in NORMAIS.items():
            if nome.count("/") <= 1 and nome.endswith("index.html"):
                self.assertEqual(pagina.titulo, "Vitor Guedes", nome)

    def test_cada_pagina_aponta_as_cinco_linguas(self):
        for nome, pagina in NORMAIS.items():
            with self.subTest(pagina=nome):
                self.assertTrue(pagina.lang)
                self.assertTrue(pagina.canonico.startswith(COMUM["endereco"]))
                self.assertLessEqual(set(COMUM["idiomas"]) - {"pt"}, set(pagina.alternativas))


class Fatos(unittest.TestCase):
    def setUp(self):
        self.base = json.loads((SITE / "dados" / "portfolio.json").read_text(encoding="utf-8"))

    def test_ids(self):
        ids = [f["id"] for f in self.base["fatos"]]
        self.assertEqual(len(ids), len(set(ids)))
        temas = {t["id"] for t in self.base["temas"]}
        for fato in self.base["fatos"]:
            with self.subTest(fato=fato["id"]):
                self.assertIn(fato["tema"], temas)

    def test_todo_fato_e_fonte_nas_cinco_linguas(self):
        for fato in self.base["fatos"]:
            with self.subTest(fato=fato["id"]):
                self.assertEqual(set(COMUM["idiomas"]), set(fato["texto"]))
                self.assertEqual(set(COMUM["idiomas"]), set(fato["fonte"]))

    def test_mesmos_numeros_nas_cinco_linguas(self):
        def numeros(texto):
            texto = re.sub(r"(?<=\d),(?=\d{1,2}(?!\d))", ".", texto)
            return set(re.findall(r"\d+(?:\.\d+)?", texto))

        for fato in self.base["fatos"]:
            if fato["id"] == "refresh-de-marca.acao.grade":  # 15h em português, 3 pm em inglês
                continue
            for idioma, texto in fato["texto"].items():
                with self.subTest(fato=fato["id"], idioma=idioma):
                    self.assertEqual(numeros(fato["texto"]["pt"]), numeros(texto))

    def test_numeros_dos_fatos_aparecem_no_site(self):
        """Todo número medido que o Bit pode citar também está escrito em alguma página."""
        paginas = " ".join(p.arquivo.read_text(encoding="utf-8") for n, p in NORMAIS.items()
                           if n == "index.html" or n.startswith("cases/"))
        for fato in self.base["fatos"]:
            if fato["estado"] != "medido" or fato["id"].endswith("quarto-trimestre"):
                continue
            for numero in re.findall(r"\d+(?:,\d+)?", fato["texto"]["pt"]):
                with self.subTest(fato=fato["id"], numero=numero):
                    self.assertIn(numero, paginas)

    def test_links_dos_temas(self):
        inicio = PAGINAS["index.html"]
        for tema in self.base["temas"]:
            destino = alvo(inicio, tema["url"])
            if destino is None:
                continue
            arquivo, ancora = destino
            relativo = arquivo.relative_to(SITE.resolve()).as_posix()
            if relativo.startswith("p/"):
                arquivo = RAIZ / relativo
            with self.subTest(tema=tema["id"]):
                self.assertTrue(arquivo.exists())
                if ancora:
                    self.assertIn(ancora, PAGINAS[arquivo.relative_to(SITE.resolve()).as_posix()].ids)


class Seguranca(unittest.TestCase):
    def test_nenhuma_chave_no_que_e_publicado(self):
        chaves = re.compile(r"sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|"
                            r"\b\d{8,10}:AA[\w-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY")
        for arquivo in SITE.rglob("*"):
            if arquivo.suffix in (".html", ".js", ".css", ".json", ".xml", ".svg"):
                with self.subTest(arquivo=arquivo.name):
                    self.assertNotRegex(arquivo.read_text(encoding="utf-8"), chaves)


if __name__ == "__main__":
    unittest.main()
