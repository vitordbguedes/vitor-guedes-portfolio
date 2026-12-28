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
        self.assertEqual(8, len(ESTRUTURA["bancos"]))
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

    def test_camila_so_no_trabalho_atual_e_no_case(self):
        """Camila aparece só onde a pergunta é sobre o trabalho atual, a linha do tempo ou o case de refresh."""
        permitidos = {"hoje", "camila", "linha-do-tempo", "refresh-de-marca"}
        for idioma in IDIOMAS:
            banco = BANCOS[idioma]
            for chave, texto in folhas(banco["ui"]):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotIn("Camila", str(texto))
            for id_, item in banco["itens"].items():
                with self.subTest(idioma=idioma, item=id_):
                    if id_ not in permitidos:
                        self.assertNotIn("Camila", item["q"] + item["a"])

    def test_quem_e_e_hoje_comecam_pelo_posicionamento(self):
        for idioma in IDIOMAS:
            itens = BANCOS[idioma]["itens"]
            with self.subTest(idioma=idioma):
                self.assertNotIn("Camila", itens["resumo"]["a"])
                self.assertIn("MarTech", itens["resumo"]["a"])
                primeira_frase = re.split(r"(?<=[.:])\s", itens["hoje"]["a"])[0]
                self.assertNotIn("Camila", primeira_frase)
                self.assertIn("Camila", itens["hoje"]["a"])

    def test_vinte_projetos_proprios_e_nove_no_portfolio(self):
        nove = r"\b(?:nove|nine|nueve|neuf)\b"
        mantem_nove = re.compile(r"(?:mantém|maintains|mantiene|porta avanti|fait vivre)\s+" + nove, re.IGNORECASE)
        for idioma in IDIOMAS:
            for id_ in ("resumo", "hoje", "projetos", "foco-produto"):
                texto = BANCOS[idioma]["itens"][id_]["a"]
                with self.subTest(idioma=idioma, item=id_):
                    self.assertIn("20", numeros(texto))
                    self.assertRegex(texto, re.compile(nove, re.IGNORECASE))
            for chave, texto in textos_mostrados(idioma):
                with self.subTest(idioma=idioma, chave=chave):
                    self.assertNotRegex(str(texto), mantem_nove)

    def test_cada_frente_do_foco_tem_evidencia_do_site(self):
        """O banco que abre o Bit explica as frentes de Vitor, cada uma com o que o site mostra."""
        self.assertEqual("foco", next(iter(ESTRUTURA["bancos"])))
        self.assertEqual(["resumo", "hoje", "foco"], ESTRUTURA["bancos"]["foco"][:3])
        evidencias = {
            "foco": ["MarTech", "CRM", "762"],
            "foco-produto": ["Claude Code", "React", "TypeScript", "GitHub Actions", "20"],
            "foco-ia": ["Claude Code", "API", "Claude, GPT", "Gemini", "A mesa compartilhada"],
            "foco-martech": ["Buzzmonitor", "CRM", "Meta Business Suite", "Google Analytics", "n8n", "120"],
            "foco-dados": ["KPI", "SQL", "Python", "Power BI", "8,7"],
            "foco-negocio": ["business case", "R$ 0", "762", "McDonald's"],
            "foco-pessoas": ["Smart Fit", "120", "Agência Farol", "Galáxia Comunicação", "30"],
        }
        for idioma in IDIOMAS:
            for id_, termos in evidencias.items():
                self.assertIn(id_, ESTRUTURA["bancos"]["foco"])
                texto = BANCOS[idioma]["itens"][id_]["a"].replace("8.7", "8,7")
                for termo in termos:
                    with self.subTest(idioma=idioma, item=id_, termo=termo):
                        self.assertIn(termo, texto)

    def test_smart_fit_em_pontos_percentuais_e_762_unidades(self):
        pontos = r"60 (?:pontos percentuais|percentage points?|puntos porcentuales|punti percentuali|points de pourcentage)"
        for idioma in IDIOMAS:
            itens = BANCOS[idioma]["itens"]
            for id_ in ("smart-fit", "destaques", "foco-pessoas"):
                with self.subTest(idioma=idioma, item=id_):
                    self.assertRegex(itens[id_]["a"], pontos)
            for id_ in ("smart-fit", "foco", "foco-negocio"):
                with self.subTest(idioma=idioma, item=id_):
                    self.assertIn("762", itens[id_]["a"])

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
