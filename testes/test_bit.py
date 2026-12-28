"""Bit: o banco de perguntas existe nas cinco línguas, segue as regras de conteúdo e só aponta para o que existe."""

import json
import re
import unittest

from test_site import COMUM, PAGINAS, RAIZ, SITE, alvo
from test_textos import CONTEUDO, IDIOMAS, PROIBIDAS, SINAIS, folhas, numeros

import construir  # noqa: E402  (test_site já pôs site/ no caminho)

ESTRUTURA = construir.ler_yaml(CONTEUDO / "bit.yml")
BANCOS = {i: construir.ler_yaml(CONTEUDO / f"bit-{i}.yml") for i in IDIOMAS}
PUBLICADOS = {i: json.loads((SITE / "dados" / f"bit-{i}.json").read_text(encoding="utf-8")) for i in IDIOMAS}
IDS = [id_ for lista in ESTRUTURA["bancos"].values() for id_ in lista]

# Bit não fala de dinheiro: nem a pergunta, nem a resposta, nem as palavras que levam a um item.
SALARIO = re.compile(r"sal[aá]ri|pretens|remunera|sueldo|salary|stipendi|salaire|retribu|compens|\bRAL\b|"
                     r"quanto ganha|how much .* earn|cu[aá]nto gana|quanto guadagna|combien .*gagne", re.IGNORECASE)
# Frases que Vitor não quer ver, e ferramentas que ele não usou.
FORA_DO_TOM = [r"efetivação na gestão", r"comandei a agência em novembro"]
FERRAMENTAS = re.compile(r"(?<!\w)(?:Make|Cursor|v0|Bolt|Replit|Zapier)(?!\w)")


def textos_do_item(item):
    """Tudo o que um item mostra ou usa para ser encontrado."""
    return [item["q"], item["a"], *item["variantes"], *map(str, item["chaves"])]


def textos_mostrados(idioma):
    """Textos que aparecem na conversa: interface, nomes dos bancos e itens. Os termos de recusa ficam de fora."""
    banco = BANCOS[idioma]
    yield from (("ui." + chave, texto) for chave, texto in folhas(banco["ui"]))
    yield from (("bancos." + chave, texto) for chave, texto in banco["bancos"].items())
    for id_, item in banco["itens"].items():
        yield from ((f"itens.{id_}", texto) for texto in textos_do_item(item))


class Paridade(unittest.TestCase):
    def test_todo_item_existe_nas_cinco_linguas_com_pergunta_resposta_e_chaves(self):
        for idioma, banco in BANCOS.items():
            with self.subTest(idioma=idioma):
                self.assertEqual(sorted(IDS), sorted(banco["itens"]))
                self.assertEqual(set(ESTRUTURA["bancos"]), set(banco["bancos"]))
                self.assertEqual(set(BANCOS["pt"]["ui"]), set(banco["ui"]))
                self.assertEqual({"oi", "obrigado", "fora"}, set(banco["termos"]))
            for id_, item in banco["itens"].items():
                with self.subTest(idioma=idioma, item=id_):
                    self.assertTrue(str(item["q"]).strip())
                    self.assertTrue(str(item["a"]).strip())
                    self.assertTrue(item["chaves"])
                    self.assertTrue(all(str(chave).strip() for chave in item["chaves"]))
                    self.assertTrue(item["variantes"])

    def test_cada_pergunta_aparece_em_um_banco_so(self):
        self.assertEqual(len(IDS), len(set(IDS)))
        self.assertLessEqual(set(ESTRUTURA["links"]), set(IDS))

    def test_bancos_grandes_o_bastante(self):
        self.assertGreaterEqual(len(IDS), 40)
        self.assertEqual(7, len(ESTRUTURA["bancos"]))
        for nome, lista in ESTRUTURA["bancos"].items():
            with self.subTest(banco=nome):
                self.assertGreaterEqual(len(lista), 3)

    def test_mesmos_numeros_nas_cinco_linguas(self):
        for idioma in IDIOMAS[1:]:
            for id_ in IDS:
                with self.subTest(idioma=idioma, item=id_):
                    self.assertEqual(set(numeros(BANCOS["pt"]["itens"][id_]["a"])),
                                     set(numeros(BANCOS[idioma]["itens"][id_]["a"])))

    def test_gerador_recusa_id_que_falta(self):
        original = construir.ler_yaml

        def sem_um_item(caminho):
            dados = original(caminho)
            if caminho.name == "bit-en.yml":
                dados["itens"].pop("resumo")
            return dados

        construir.ler_yaml = sem_um_item
        try:
            comum, textos = construir.carregar()
            with self.assertRaises(ValueError):
                construir.banco_do_bit(comum, textos)
        finally:
            construir.ler_yaml = original


class Regras(unittest.TestCase):
    def test_sem_travessao_nem_sinais(self):
        for idioma in IDIOMAS:
            for chave, texto in folhas(BANCOS[idioma]):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertFalse(set(str(texto)) & set(SINAIS))

    def test_palavras_e_ferramentas_proibidas(self):
        padrao = re.compile(r"(?<!\w)(?:" + "|".join(PROIBIDAS + FORA_DO_TOM) + r")(?!\w)", re.IGNORECASE)
        sensivel = {"rota", "cursor", "bolt", "ginga"}
        for idioma in IDIOMAS:
            for chave, texto in folhas(BANCOS[idioma]):
                with self.subTest(idioma=idioma, chave=chave):
                    for achado in padrao.findall(str(texto)):
                        if achado.lower() in sensivel and achado == achado.lower():
                            continue
                        self.fail(achado)
                    self.assertNotRegex(str(texto), FERRAMENTAS)

    def test_nada_sobre_salario(self):
        for idioma in IDIOMAS:
            for chave, texto in textos_mostrados(idioma):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), SALARIO)

    def test_salario_e_recusado(self):
        """O assunto não tem resposta, mas Bit reconhece a pergunta para recusar com educação."""
        for idioma in IDIOMAS:
            with self.subTest(idioma=idioma):
                self.assertTrue(any(SALARIO.search(termo) for termo in BANCOS[idioma]["termos"]["fora"]))

    def test_sem_gostos_nem_curiosidades(self):
        for idioma in IDIOMAS:
            with self.subTest(idioma=idioma):
                self.assertFalse({"gostos", "curiosidades", "musica", "fun"} & set(BANCOS[idioma]["itens"]))
                self.assertNotIn("gostos", BANCOS[idioma]["bancos"])

    def test_detracao_em_pontos_percentuais(self):
        for idioma in IDIOMAS:
            for chave, texto in textos_mostrados(idioma):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), r"(?<![\d,.])60\s?%")

    def test_camila_sem_data_de_saida(self):
        fim = re.compile(r"2026\s*(?:-|–|a|to|al|à|au|até|until|hasta|fino a|jusqu)\s*(?:\w+\s+(?:de\s+)?)?20\d\d|2027")
        for idioma in IDIOMAS:
            for chave, texto in textos_mostrados(idioma):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), fim)
                    self.assertNotRegex(str(texto), r"Camila (?:Marketing|Comunica)")

    def test_avisos_dos_projetos(self):
        """ANT tem dados simulados, A mesa compartilhada não é oficial e o quiz não é de marca nenhuma."""
        avisos = {
            "projeto-ant": r"simulad|simulated|simulat|simulée",
            "comer-fora-ia": r"não oficial|unofficial|no oficial|non ufficiale|non officiel",
            "quiz-de-capsulas": r"nenhuma marca|any brand|ninguna marca|alcuna marca|une marque",
        }
        for idioma in IDIOMAS:
            for id_, aviso in avisos.items():
                with self.subTest(idioma=idioma, item=id_):
                    self.assertRegex(BANCOS[idioma]["itens"][id_]["a"], aviso)


class Publicado(unittest.TestCase):
    def test_todo_link_das_respostas_existe(self):
        inicio = PAGINAS["index.html"]
        for idioma, banco in PUBLICADOS.items():
            links = [link for item in banco["itens"] for link in item["links"]]
            links += [link for grupo in banco["redirecionar"].values() for link in grupo]
            for link in links:
                href = link["href"]
                with self.subTest(idioma=idioma, link=href):
                    self.assertTrue(link["texto"].strip())
                    destino = alvo(inicio, href)
                    if destino is None:
                        self.assertRegex(href, r"^(?:https://|mailto:)")
                        continue
                    arquivo, ancora = destino
                    relativo = arquivo.relative_to(SITE.resolve()).as_posix()
                    if relativo.startswith("p/") or arquivo.name == COMUM["pdf"]:
                        arquivo = RAIZ / relativo
                    self.assertTrue(arquivo.exists(), "arquivo não existe")
                    if ancora:
                        self.assertIn(ancora, PAGINAS[relativo].ids)

    def test_redirecionamento_leva_a_contatos_e_secoes(self):
        for idioma, banco in PUBLICADOS.items():
            with self.subTest(idioma=idioma):
                hrefs = {link["href"] for link in banco["redirecionar"]["contato"]}
                self.assertEqual({"https://wa.me/5571981937734", "mailto:vitordbguedes@gmail.com",
                                  "https://www.linkedin.com/in/vitormbguedes", "https://github.com/vitordbguedes"}, hrefs)
                secoes = {link["href"].rpartition("#")[2] for link in banco["redirecionar"]["secoes"]}
                self.assertEqual({"cases", "projects", "experience", "education", "contact"}, secoes)

    def test_cada_pagina_carrega_o_bit_do_seu_idioma(self):
        for nome, pagina in PAGINAS.items():
            html = pagina.arquivo.read_text(encoding="utf-8")
            with self.subTest(pagina=nome):
                achado = re.search(r'<script src="[^"]*assets/js/bit\.js[^"]*" data-dados="([^"?]+)', html)
                self.assertTrue(achado, "sem o script do Bit")
                self.assertIn(f"bit-{pagina.lang[:2]}.json", achado.group(1))
                self.assertNotIn("data-bit", html)
                self.assertNotIn('class="perguntar"', html)

    def test_projeto_bit_continua_no_portfolio(self):
        self.assertEqual("p/bit/", COMUM["projetos"]["itens"]["bit"]["site"])
        self.assertNotIn("embutir", COMUM["projetos"]["itens"]["bit"])
        self.assertTrue((RAIZ / "p" / "bit" / "index.html").exists())


if __name__ == "__main__":
    unittest.main()
