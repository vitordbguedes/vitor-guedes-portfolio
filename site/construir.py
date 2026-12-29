#!/usr/bin/env python3
"""Gera o site a partir de site/ (textos, modelos, estilos, imagens).

    python3 site/construir.py                      escreve na raiz do repositório, que é o que o GitHub Pages publica
    python3 site/construir.py --destino /tmp/site  escreve em outra pasta
    python3 site/construir.py --previa             links com index.html explícito, para hospedagem sem índice de pasta

Cada idioma vira uma pasta (português na raiz) e cada case vira uma página.
Os textos ficam em conteudo/<idioma>.yml; o que não muda entre idiomas fica em conteudo/comum.yml.
"""

import argparse
import hashlib
import json
import re
import shutil
from pathlib import Path

import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined, pass_context
from markupsafe import Markup, escape

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
CHAMADA = re.compile(r"\s*\[n:([a-z]+)\]")


# ---------------------------------------------------------------- conteúdo


def ler_yaml(caminho):
    return yaml.safe_load(caminho.read_text(encoding="utf-8"))


def tipografia(valor, idioma):
    """Apóstrofo curvo e espaço que não quebra entre número e unidade (e antes de : ; ! ? em francês)."""
    if isinstance(valor, dict):
        return {k: tipografia(v, idioma) for k, v in valor.items()}
    if isinstance(valor, list):
        return [tipografia(v, idioma) for v in valor]
    if not isinstance(valor, str):
        return valor
    valor = re.sub(r"(?<=\w)'", "\u2019", valor)
    valor = re.sub(r"(?<=\d) (?=(?:mil|mila|k|h|am|pm|%)(?!\w))", "\u00a0", valor)
    valor = valor.replace("R$ ", "R$\u00a0")
    if idioma == "fr":
        valor = re.sub(r" (?=[:;!?])", "\u00a0", valor)
    return valor


def carregar():
    """Devolve (comum, {idioma: textos}) com os projetos já completos."""
    comum = ler_yaml(AQUI / "conteudo" / "comum.yml")
    textos = {}
    for idioma in comum["idiomas"]:
        arquivo = AQUI / "conteudo" / f"{idioma}.yml"
        if arquivo.exists():
            textos[idioma] = tipografia(ler_yaml(arquivo), idioma)
    comum["idiomas"] = [i for i in comum["idiomas"] if i in textos]

    for id_, projeto in comum["projetos"]["itens"].items():
        projeto.setdefault("site", "")
        projeto.setdefault("repo", "")
        projeto.setdefault("jogo", "")
        projeto.setdefault("teste", "")
        projeto["tela"] = (AQUI / "projetos" / f"{id_}.webp").exists()
    return comum, textos


class Notas:
    """Troca [n:chave] pelo número da nota e guarda quais notas a página citou."""

    def __init__(self, textos):
        self.numeros = {chave: i for i, chave in enumerate(textos["notas"]["itens"], 1)}
        self.rotulo = textos["notas"]["chamada"]
        self.citadas = set()

    def __call__(self, texto):
        def ligar(achado):
            chave = achado.group(1)
            numero = self.numeros[chave]
            ancora = "" if chave in self.citadas else f' id="ref-{chave}"'
            self.citadas.add(chave)
            return (
                f'<sup><a href="#nota-{chave}"{ancora} '
                f'aria-label="{escape(self.rotulo)} {numero}">{numero}</a></sup>'
            )

        return Markup(CHAMADA.sub(ligar, str(escape(texto))))


# ---------------------------------------------------------------- endereços


class Enderecos:
    """Calcula caminhos relativos, para o site funcionar em qualquer subpasta."""

    def __init__(self, previa):
        self.indice = "index.html" if previa else ""

    @staticmethod
    def publico(idioma, pagina):
        partes = ([] if idioma == "pt" else [idioma]) + ([pagina] if pagina else [])
        return "/".join(partes) + ("/" if partes else "")

    def de(self, idioma, pagina):
        """Devolve (prefixo até a raiz, função que liga a outra página)."""
        fundo = self.publico(idioma, pagina).count("/")
        raiz = "../" * fundo

        def ir(outro_idioma, outra_pagina):
            return (raiz + self.publico(outro_idioma, outra_pagina) + self.indice) or "./"

        return raiz, ir


def endereco_projeto(site, idioma, raiz):
    """Site próprio fica como está; caminho deste repositório ganha o prefixo. O idioma vai junto."""
    destino = site if "://" in site else raiz + site
    destino, _, ancora = destino.partition("#")
    return f"{destino}{'&' if '?' in destino else '?'}lang={idioma}{'#' + ancora if ancora else ''}"


# ---------------------------------------------------------------- páginas


def dados_pessoa(comum, textos):
    """Dados estruturados (schema.org) da página inicial."""
    return Markup(
        json.dumps(
            {
                "@context": "https://schema.org",
                "@type": "Person",
                "name": "Vitor Guedes",
                "url": comum["endereco"],
                "image": comum["endereco"] + "assets/img/compartilhar-pt.jpg",
                "description": textos["meta"]["descricao"],
                "worksFor": {"@type": "Organization", "name": "Camila"},
                "knowsLanguage": ["pt-BR", "en", "es", "fr", "it"],
                "sameAs": [comum["contato"]["linkedin"], comum["contato"]["github"]],
            },
            ensure_ascii=False,
        ).replace("<", "\\u003c")
    )


def redirecionar(comum):
    """Mantém vivos os endereços que já circularam: ?lang=en, #case-01, ?ant."""
    ant = comum["projetos"]["itens"]["projeto-ant"].get("site") or "#p-projeto-ant"
    outros = [i for i in comum["idiomas"] if i != "pt"]
    return Markup(
        "(function(){"
        f"var casos={json.dumps(comum['ancoras_antigas'])},idiomas={json.dumps(outros)},"
        "q=new URLSearchParams(location.search),h=location.hash,l=q.get('lang'),de=document.referrer;"
        f"if(q.has('ant')||h==='#ant'){{location.replace({json.dumps(ant)});return}}"
        "if(!l&&de.indexOf(location.origin)!==0){try{l=localStorage.getItem('vg-lang')}catch(e){}}"
        "var pasta=idiomas.indexOf(l)<0?'':l+'/';"
        "if(casos[h])location.replace(pasta+casos[h]);"
        "else if(pasta)location.replace(pasta+h)"
        "})()"
    )


def desenho_do_campo():
    """Código que desenha os 762 quadros, sem comentários nem espaços no começo das linhas."""
    linhas = (AQUI / "modelos" / "campo.js").read_text(encoding="utf-8").splitlines()
    return Markup("\n".join(l.strip() for l in linhas if l.strip() and not l.strip().startswith("//")) + "\n")


def juntar_traducao(base, idioma, traducao):
    """Põe nomes, fontes e textos de um idioma ao lado do português. Id que falta ou sobra é erro."""
    for grupo in ("nomes", "fontes"):
        for chave, valores in base[grupo].items():
            valores[idioma] = traducao[grupo].get(chave, valores["pt"]) if grupo == "nomes" else traducao[grupo][chave]
    for fato in base["fatos"]:
        fato["texto"][idioma] = traducao["textos"].pop(fato["id"])
    if traducao["textos"]:
        raise ValueError(f"fatos-{idioma}.yml tem ids que não existem: {', '.join(traducao['textos'])}")


def base_de_fatos(comum, textos):
    """dados/portfolio.json: os fatos do portfólio em frases curtas, com fonte e limite, para o Bit responder."""
    base = ler_yaml(AQUI / "conteudo" / "fatos.yml")
    for idioma in textos:
        traducao = AQUI / "conteudo" / f"fatos-{idioma}.yml"
        if traducao.exists():
            juntar_traducao(base, idioma, ler_yaml(traducao))
    itens = comum["projetos"]["itens"]
    temas = dict(base["temas"])
    nomes = dict(base["nomes"])
    for id_ in comum["cases"]:
        temas[id_] = {"tipo": "case", "caminho": f"cases/{id_}/"}
        nomes[id_] = {i: t["cases"][id_]["marca"] for i, t in textos.items()}
    for id_, projeto in itens.items():
        temas[id_] = {"tipo": "projeto", "caminho": projeto["site"] or f"#p-{id_}"}
        nomes[id_] = {i: projeto["nome"] for i in textos}

    def endereco(tema):
        caminho = temas[tema]["caminho"]
        return caminho if "://" in caminho else comum["endereco"] + caminho

    fatos = []
    for fato in base["fatos"]:
        tema, aspecto, _ = fato["id"].split(".")
        completo = {"id": fato["id"], "tema": tema, "aspecto": aspecto, "texto": fato["texto"],
                    "estado": fato.get("estado", "declarado")}
        if "valor" in fato:
            completo["valor"] = fato["valor"]
        if "periodo" in fato:
            inicio, fim = fato["periodo"]
            completo["periodo"] = {"inicio": str(inicio), "fim": str(fim) if fim else None}
        completo["fonte"] = base["fontes"][fato.get("fonte", "relato")]
        completo["url"] = endereco(tema)
        fatos.append(completo)

    return {
        "versao": 1,
        "endereco": comum["endereco"],
        "idiomas": sorted({i for f in fatos for i in f["texto"]}, key=["pt", "en", "es", "it", "fr"].index),
        "temas": [{"id": id_, "tipo": t["tipo"], "nome": nomes[id_], "url": endereco(id_)} for id_, t in temas.items()],
        "fatos": fatos,
    }


# Seções da página inicial que o Bit pode indicar, com o título que cada uma tem em <idioma>.yml.
SECOES_DO_BIT = {
    "impact": ("resultados", "titulo"), "cases": ("cases", "titulo"), "projects": ("projetos", "titulo"),
    "experience": ("experiencia", "titulo"), "how": ("metodo", "titulo"), "leadership": ("lideranca", "titulo"),
    "skills": ("competencias", "titulo"), "education": ("formacao", "titulo"),
    "certificados": ("formacao", "certificados_titulo"), "about": ("sobre", "titulo"),
    "contact": ("contato", "titulo"), "notes": ("notas", "titulo"),
}


def banco_do_bit(comum, textos, indice="", previa=False):
    """dados/bit-<idioma>.json: perguntas, respostas e links do Bit. Id que falta ou sobra é erro.

    Links internos saem relativos à raiz do site; a página soma o próprio prefixo.
    """
    estrutura = ler_yaml(AQUI / "conteudo" / "bit.yml")
    ids = [id_ for lista in estrutura["bancos"].values() for id_ in lista]
    if len(ids) != len(set(ids)):
        raise ValueError("bit.yml repete uma pergunta em dois bancos")
    if set(estrutura["links"]) - set(ids):
        raise ValueError(f"bit.yml tem links de ids que não existem: {', '.join(set(estrutura['links']) - set(ids))}")

    bancos = {}
    for idioma, t in textos.items():
        arquivo = AQUI / "conteudo" / f"bit-{idioma}.yml"
        if not arquivo.exists():
            continue
        dados = ler_yaml(arquivo)
        if set(dados["itens"]) != set(ids):
            diferenca = set(dados["itens"]) ^ set(ids)
            raise ValueError(f"bit-{idioma}.yml não bate com bit.yml: {', '.join(sorted(diferenca))}")
        ui = tipografia(dados["ui"], idioma)
        inicio = Enderecos.publico(idioma, "")

        def ligar(alvo):
            if alvo.startswith("#"):
                if alvo[1:] not in SECOES_DO_BIT:
                    raise ValueError(f"bit.yml: seção desconhecida: {alvo}")
                grupo, chave = SECOES_DO_BIT[alvo[1:]]
                return {"href": inicio + indice + alvo, "texto": ui["rotulo_secao"].format(nome=t[grupo][chave])}
            tipo, _, id_ = alvo.partition(":")
            if tipo == "case":
                return {"href": Enderecos.publico(idioma, f"cases/{id_}") + indice,
                        "texto": ui["rotulo_case"].format(nome=comum["cases_curto"][id_])}
            if tipo == "projeto":
                projeto = comum["projetos"]["itens"][id_]
                href = endereco_projeto(projeto["site"], idioma, "") if projeto["site"] else f"{inicio}{indice}#p-{id_}"
                return {"href": href, "texto": ui["rotulo_projeto"].format(nome=projeto["nome"])}
            if tipo == "contato":
                contato = comum["contato"]
                href = {"email": f"mailto:{contato['email']}", "whatsapp": f"{comum['endereco']}whatsapp/",
                        "linkedin": contato["linkedin"], "github": contato["github"]}[id_]
                return {"href": href, "texto": t["contato"]["canais"][id_]}
            if alvo == "pdf":
                return None if previa else {"href": inicio + comum["pdf"], "texto": t["rodape"]["pdf"]}
            if alvo == "repositorio":
                return {"href": comum["repositorio"], "texto": t["rodape"]["codigo"]}
            raise ValueError(f"bit.yml: link desconhecido: {alvo}")

        def ligar_todos(alvos):
            return [link for link in map(ligar, alvos) if link]

        bancos[idioma] = {
            "versao": 1,
            "idioma": idioma,
            "ui": ui,
            "bancos": [{"id": id_, "nome": tipografia(dados["bancos"][id_], idioma), "itens": lista}
                       for id_, lista in estrutura["bancos"].items()],
            "itens": [{"id": id_,
                       "q": tipografia(dados["itens"][id_]["q"], idioma),
                       "a": tipografia(dados["itens"][id_]["a"], idioma),
                       "variantes": dados["itens"][id_]["variantes"],
                       "chaves": [str(chave) for chave in dados["itens"][id_]["chaves"]],
                       "links": ligar_todos(estrutura["links"].get(id_, []))}
                      for id_ in ids],
            "termos": {grupo: [str(termo) for termo in lista] for grupo, lista in dados["termos"].items()},
            "redirecionar": {grupo: ligar_todos(alvos) for grupo, alvos in estrutura["redirecionar"].items()},
        }
    return bancos


def ambiente():
    env = Environment(
        loader=FileSystemLoader(AQUI / "modelos"),
        autoescape=True,
        trim_blocks=True,
        lstrip_blocks=True,
        undefined=StrictUndefined,
    )

    @pass_context
    def notas(contexto, texto):
        return contexto["anotador"](texto)

    env.filters["notas"] = notas
    env.filters["endereco_projeto"] = endereco_projeto
    return env


def ligar_prova(comum, textos, ir):
    """Em Competências, cada item aponta para o case, o projeto ou a lista em que foi usado."""

    def prova(alvo):
        if alvo in comum["cases"]:
            destino, nome = ir(textos["codigo"], f"cases/{alvo}"), comum["cases_curto"][alvo]
        elif alvo == "certificados":
            destino, nome = "#certificados", textos["competencias"]["certificados"]
        elif alvo == "lideranca":
            destino, nome = "#leadership", textos["lideranca"]["titulo"]
        else:
            destino, nome = f"#p-{alvo}", comum["projetos"]["itens"][alvo]["nome"]
        return Markup(f'<a href="{escape(destino)}">{escape(nome)}</a>')

    return prova


def paginas(comum):
    yield "", "inicio.html"
    for id_ in comum["cases"]:
        yield f"cases/{id_}", "case.html"


def construir(destino, previa=False):
    comum, textos = carregar()
    enderecos = Enderecos(previa)
    env = ambiente()
    bit = {idioma: json.dumps(banco, ensure_ascii=False, indent=1) + "\n"
           for idioma, banco in banco_do_bit(comum, textos, enderecos.indice, previa).items()}
    versao = copiar_arquivos(destino, extras=bit.values())
    desenho = desenho_do_campo()
    escritos = []
    for idioma, banco in bit.items():
        escrever(destino / "dados" / f"bit-{idioma}.json", banco)

    for idioma, t in textos.items():
        for pagina, modelo in paginas(comum):
            raiz, ir = enderecos.de(idioma, pagina)
            id_ = pagina.removeprefix("cases/") if pagina else ""
            caso = t["cases"][id_] if id_ else None
            seguinte = ""
            if id_:
                ordem = comum["cases"]
                seguinte = ordem[(ordem.index(id_) + 1) % len(ordem)]
            anotador = Notas(t)
            html = env.get_template(modelo).render(
                t=t,
                c=comum,
                textos=textos,
                projetos=comum["projetos"]["itens"],
                todos_no_ar=all(p["site"] for p in comum["projetos"]["itens"].values()),
                pagina=pagina,
                id=id_,
                seguinte=seguinte,
                titulo=f"{caso['titulo']} | Vitor Guedes" if caso else t["meta"]["titulo"],
                descricao=caso["descricao"] if caso else t["meta"]["descricao"],
                raiz=raiz,
                ir=ir,
                publico=enderecos.publico,
                caminho_publico=enderecos.publico(idioma, pagina),
                versao=versao,
                previa=previa,
                desenho=desenho,
                dados_pessoa=dados_pessoa(comum, t),
                redirecionar="" if previa else redirecionar(comum),
                prova=ligar_prova(comum, t, ir),
                anotador=anotador,
                chamadas=anotador.citadas,
            )
            arquivo = destino / enderecos.publico(idioma, pagina) / "index.html"
            escrever(arquivo, html)
            escritos.append(arquivo)

    escrever(destino / "whatsapp" / "index.html", env.get_template("whatsapp.html").render(destino=comum["contato"]["whatsapp"]))
    if not previa:
        fatos = json.dumps(base_de_fatos(comum, textos), ensure_ascii=False, indent=1)
        escrever(destino / "dados" / "portfolio.json", fatos + "\n")
        escrever(destino / "404.html", nao_encontrada(env, comum, textos, versao))
        escrever(destino / "sitemap.xml", mapa(comum, enderecos))
    return escritos


def nao_encontrada(env, comum, textos, versao):
    """O GitHub Pages serve esta página em qualquer caminho, então os links dela são absolutos."""
    t = textos["pt"]
    base = comum["endereco"]
    return env.get_template("404.html").render(
        t=t, c=comum, textos=textos, pagina="404", titulo=t["nao_encontrada"]["titulo"],
        descricao=t["nao_encontrada"]["texto"], raiz=base, versao=versao, previa=False,
        ir=lambda idioma, _: base + Enderecos.publico(idioma, ""),
        publico=lambda idioma, _: Enderecos.publico(idioma, ""), caminho_publico="",
    )


def mapa(comum, enderecos):
    linhas = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for pagina, _ in paginas(comum):
        for idioma in comum["idiomas"]:
            linhas.append(f"  <url><loc>{comum['endereco']}{enderecos.publico(idioma, pagina)}</loc>")
            for outro in comum["idiomas"]:
                codigo = "pt-BR" if outro == "pt" else outro
                linhas.append(f'    <xhtml:link rel="alternate" hreflang="{codigo}" '
                              f'href="{comum["endereco"]}{enderecos.publico(outro, pagina)}"/>')
            linhas.append("  </url>")
    return "\n".join(linhas + ["</urlset>", ""])


# ---------------------------------------------------------------- arquivos


def escrever(caminho, texto):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_text(texto, encoding="utf-8")


def copiar_arquivos(destino, extras=()):
    """Copia estilos, scripts, fontes e imagens. Devolve a versão usada para renovar o cache.

    A versão resume estilos, scripts, o ícone e os textos em `extras` (as respostas do Bit).
    As pastas de imagens são só do gerador: o que saiu de site/ também sai de lá.
    """
    pastas = {"estilos": "css", "scripts": "js", "fontes": "fonts", "imagens": "img", "projetos": "projetos", "filmes": "filmes"}
    resumo = hashlib.sha256()
    for origem, nome in pastas.items():
        arquivos = sorted((AQUI / origem).glob("*"))
        if origem in ("imagens", "projetos", "filmes"):
            atuais = {arquivo.name for arquivo in arquivos}
            for antigo in (destino / "assets" / nome).glob("*"):
                if antigo.is_file() and antigo.name not in atuais:
                    antigo.unlink()
        for arquivo in arquivos:
            alvo = destino / "assets" / nome / arquivo.name
            alvo.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(arquivo, alvo)
            if origem in ("estilos", "scripts") or arquivo.name == "icone.svg":
                resumo.update(arquivo.read_bytes())
    for texto in extras:
        resumo.update(texto.encode("utf-8"))
    return resumo.hexdigest()[:8]


def principal():
    leitor = argparse.ArgumentParser(description="Gera o site.")
    leitor.add_argument("--destino", type=Path, default=RAIZ, help="pasta de saída (padrão: raiz do repositório)")
    leitor.add_argument("--previa", action="store_true", help="links com index.html explícito")
    opcoes = leitor.parse_args()
    escritos = construir(opcoes.destino.resolve(), opcoes.previa)
    print(f"{len(escritos)} páginas em {opcoes.destino.resolve()}")


if __name__ == "__main__":
    principal()
