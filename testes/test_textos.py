"""Os textos das cinco línguas dizem a mesma coisa e respeitam as regras de conteúdo."""

import re
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "site"))

import construir  # noqa: E402

CONTEUDO = RAIZ / "site" / "conteudo"
IDIOMAS = ["pt", "en", "es", "it", "fr"]
TEXTOS = {i: construir.ler_yaml(CONTEUDO / f"{i}.yml") for i in IDIOMAS}

# Regras de Vitor: palavras e ferramentas que não entram no portfólio, em nenhuma língua.
PROIBIDAS = [
    r"trainee", r"monitor(?:es|a|as|i)?", r"tut(?:or|ora|orial|orials)", r"São Paulo", r"Sao Paulo",
    r"Vamos Trabalhar", r"Publicitário formado", r"Cold Crew", r"Ginga", r"Petromed", r"Sertão Vivo",
    r"Camila Marketing", r"ROTA", r"Cursor", r"v0", r"Bolt", r"Replit", r"Zapier", r"Databricks",
    r"Nestlé", r"Nescafé", r"Dolce Gusto", r"Starbucks", r"FlightSP", r"p\.p\.", r"engenheiro", r"engineer",
]
# Sinais que a fonte do site não desenha ou que Vitor não quer no texto.
SINAIS = "—→←↗≈≤≥✦"


def folhas(valor, caminho=""):
    """Percorre o YAML e devolve (caminho, texto) de cada folha."""
    if isinstance(valor, dict):
        for chave, dentro in valor.items():
            yield from folhas(dentro, f"{caminho}.{chave}" if caminho else str(chave))
    elif isinstance(valor, list):
        for i, dentro in enumerate(valor):
            yield from folhas(dentro, f"{caminho}[{i}]")
    else:
        yield caminho, valor


def numeros(texto):
    """Números de um texto, iguais em qualquer língua: 3,1 mil = 3.1k = 3,1 k."""
    texto = re.sub(r"\[n:[a-z]+\]", "", texto)
    # Milhar: 1.650, 1,650 e 1 650 são o mesmo número.
    texto = re.sub(r"(?<!\d)(?<!\d[.,])(\d{1,3})[.,\u00a0\u202f ](\d{3})(?!\d)", r"\1\2", texto)
    texto = re.sub(r"(?<=\d),(?=\d{1,2}(?!\d))", ".", texto)
    return sorted(re.findall(r"\d+(?:\.\d+)?", texto))


FOLHAS = {i: dict(folhas(t)) for i, t in TEXTOS.items()}


class Paridade(unittest.TestCase):
    def test_mesmas_chaves(self):
        for idioma in IDIOMAS[1:]:
            with self.subTest(idioma=idioma):
                self.assertEqual(set(FOLHAS["pt"]) - {c for c in FOLHAS["pt"] if "idiomas[" in c},
                                 set(FOLHAS[idioma]) - {c for c in FOLHAS[idioma]
                                                        if "idiomas[" in c or ".traducao" in c})

    def test_mesmos_numeros(self):
        # O inglês escreve horas e meses de outro jeito (3 pm em vez de 15h, Apr 2024 em vez de 04/2024).
        so_no_ingles = re.compile(r"cases\.refresh-de-marca\.secoes\[2\]\.texto\[0\]|experiencia\.itens\[\d\]\.quando")
        for idioma in IDIOMAS[1:]:
            for chave, texto in FOLHAS["pt"].items():
                if "idiomas[" in chave or not isinstance(texto, str) or (idioma == "en" and so_no_ingles.match(chave)):
                    continue
                with self.subTest(idioma=idioma, chave=chave):
                    # "nota 10" vira "10 out of 10" fora do Brasil: vale o conjunto, não a repetição.
                    self.assertEqual(set(numeros(texto)), set(numeros(FOLHAS[idioma][chave])))

    def test_mesmas_notas(self):
        for idioma in IDIOMAS[1:]:
            for chave, texto in FOLHAS["pt"].items():
                if isinstance(texto, str) and "[n:" in texto:
                    with self.subTest(idioma=idioma, chave=chave):
                        self.assertEqual(re.findall(r"\[n:\w+\]", texto),
                                         re.findall(r"\[n:\w+\]", FOLHAS[idioma][chave]))

    def test_frases_publicadas_ficam_em_portugues(self):
        """O que foi publicado aparece como foi publicado; a tradução vem ao lado."""
        for case in ("mcdonalds-grammys", "smart-fit"):
            original = TEXTOS["pt"]["cases"][case]["frases"]["itens"]
            for idioma in IDIOMAS[1:]:
                frases = TEXTOS[idioma]["cases"][case]["frases"]
                with self.subTest(case=case, idioma=idioma):
                    self.assertEqual(original, frases["itens"])
                    self.assertEqual(len(original), len(frases["traducao"]))


class Regras(unittest.TestCase):
    def test_palavras_proibidas(self):
        padrao = re.compile(r"(?<!\w)(?:" + "|".join(PROIBIDAS) + r")(?!\w)", re.IGNORECASE)
        sensivel = {"rota", "cursor", "bolt", "ginga"}  # palavras comuns: só valem como nome próprio
        arquivos = [CONTEUDO / f"{i}.yml" for i in IDIOMAS] + sorted(CONTEUDO.glob("fatos*.yml"))
        for arquivo in arquivos:
            for chave, texto in folhas(construir.ler_yaml(arquivo)):
                for achado in padrao.findall(str(texto)):
                    if achado.lower() in sensivel and achado == achado.lower():
                        continue
                    self.fail(f"{arquivo.name} {chave}: {achado}")

    def test_so_tecnologia_que_esta_no_codigo_dos_projetos(self):
        for idioma in IDIOMAS:
            for chave, texto in FOLHAS[idioma].items():
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), r"(?i)\b(?:gpt|fastapi)\b")

    def test_sinais(self):
        for idioma, itens in FOLHAS.items():
            for chave, texto in itens.items():
                with self.subTest(idioma=idioma, chave=chave):
                    # O travessão entre os anos da formação foi pedido por Vitor (29/12/2026).
                    if chave == "formacao.instituicao":
                        texto = texto.replace("2023\u00a0—\u00a02026", "")
                    self.assertFalse(set(str(texto)) & set(SINAIS))

    def test_detracao_em_pontos_percentuais(self):
        """A queda foi de 60 pontos percentuais; '60%' seria outro número."""
        for idioma, itens in FOLHAS.items():
            for chave, texto in itens.items():
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), r"(?<![\d,.])60\s?%")

    def test_portugues_nao_lista_o_proprio_portugues(self):
        nomes = [linha[0] for linha in TEXTOS["pt"]["competencias"]["idiomas"]]
        self.assertNotIn("Português", nomes)


if __name__ == "__main__":
    unittest.main()
