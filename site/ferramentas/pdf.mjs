// Gera o PDF do portfólio com o mesmo desenho do site: fundo escuro, quadros das cenas 3D, cases e projetos, em A4.
//   python3 site/construir.py --destino /tmp/site
//   NODE_PATH=$(npm root -g) node site/ferramentas/pdf.mjs /tmp/site Vitor-Guedes-Portfolio.pdf [idioma]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { servir, GRAFICOS } from "./servidor.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const [pasta, saida, idioma = "pt"] = process.argv.slice(2);
if (!pasta || !saida) throw new Error("Uso: pdf.mjs <pasta do site> <arquivo.pdf> [idioma]");

const LARGURA = 1240, ALTURA = 1754;
const { raiz, servidor } = await servir(path.resolve(pasta));
const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: GRAFICOS });
const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: ALTURA }, reducedMotion: "reduce", deviceScaleFactor: 1.5 });
pagina.setDefaultTimeout(90000);
await pagina.route("**/*", (rota) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(rota.request().url()) ? rota.continue() : rota.abort()));
await pagina.goto(raiz + (idioma === "pt" ? "" : `${idioma}/`));
await pagina.addStyleTag({ content: await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "pdf.css"), "utf8").then((css) => css.replace("body > :not(#pdf),", "body.montado > :not(#pdf),")) });
await pagina.addStyleTag({ content: ".topo, .bit, .pular, #bit { display: none !important; }" });
await pagina.evaluate(() => document.fonts.ready);

// 1. Fotos das cenas, com o quadro parado no melhor instante.
const quadros = {};
async function foto(nome, seletor, instante, etapa) {
  await pagina.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center", behavior: "instant" }), seletor);
  await pagina.waitForFunction((s) => document.querySelector(s).cena, seletor);
  await pagina.waitForTimeout(500);
  // A rolagem também escolhe a etapa: por isso ela é marcada no mesmo passo em que o quadro é desenhado.
  await pagina.evaluate(([s, t, n]) => { const cena = document.querySelector(s); if (n !== undefined) cena.dataset.etapa = n; cena.cena.instante(t, 0); }, [seletor, instante, etapa]);
  quadros[nome] = `data:image/jpeg;base64,${(await pagina.locator(seletor).screenshot({ type: "jpeg", quality: 84 })).toString("base64")}`;
}
await pagina.evaluate(() => document.body.classList.add("retrato-capa"));
await foto("capa", ".cena-abertura", 11);
await pagina.evaluate(() => document.body.classList.remove("retrato-capa"));
await pagina.addStyleTag({ content: ".cena-frentes { position: relative !important; top: 0 !important; width: 236px; height: 318px !important; border-radius: 0; } .cena-processo { height: 600px; border-radius: 0; }" });
for (let i = 0; i < 8; i++) await foto(`frente${i}`, ".cena-frentes", 7, i);
await foto("resultados", ".cena-resultados", 30);
await foto("processo", ".cena-processo", 30, 7);

// 2. Montagem das páginas a partir do próprio site.
const folhas = await pagina.evaluate(async (quadros) => {
  const $ = (s, e = document) => e.querySelector(s), copia = (s) => $(s).cloneNode(true);
  const el = (tag, classe, ...filhos) => { const e = document.createElement(tag); if (classe) e.className = classe; e.append(...filhos.filter(Boolean)); return e; };
  const imagem = (src) => Object.assign(new Image(), { src, className: "foto-cena", alt: "" });
  const site = $('link[rel="canonical"]').href;
  const pdf = el("div"); pdf.id = "pdf";
  const folha = (classe, ...filhos) => { const f = el("section", `folha ${classe}`, el("div", "dentro", ...filhos)); pdf.append(f); return f; };

  // Capa
  const capa = el("section", "folha capa-folha", imagem(quadros.capa), copia(".rodape .selo"), copia(".fala"), copia(".impacto"));
  $(".acoes", capa).remove();
  const canais = el("p", "capa-canais"); document.querySelectorAll("#contact .canais li:not(.em-tela) a").forEach((a) => { const c = a.cloneNode(true); if (/whatsapp/.test(a.href)) c.textContent = "WhatsApp"; canais.append(c); });
  capa.append(canais); pdf.append(capa);

  // Onde eu atuo
  const foco = copia("#focus"); $(".cena-frentes", foco).remove(); $(".atuacao", foco).className = "";
  foco.querySelectorAll(".pilares > li").forEach((li, i) => li.replaceChildren(imagem(quadros[`frente${i}`]), el("div", "", ...li.childNodes)));
  folha("", foco);

  // Resultados, com as notas que explicam cada número
  const res = copia("#impact"); $(".cena-resultados", res).replaceWith(imagem(quadros.resultados));
  const como = copia("#how"), principios = $(".principios", como); principios.remove(); $(".cena-processo", como).replaceWith(imagem(quadros.processo));
  folha("", res, copia("#notes"));

  // Cases: a história inteira fica no site; aqui entram a decisão, o resultado e o limite.
  const cartoes = await Promise.all([...document.querySelectorAll(".lista-cases .case-cartao")].map(async (a, n) => {
    const doc = new DOMParser().parseFromString(await (await fetch(a.href)).text(), "text/html"), secoes = [...doc.querySelectorAll(".case-texto section")];
    const id = a.href.replace(/\/(index\.html)?$/, "").split("/").pop(), parte = (s) => el("div", "", el("h4", "", $("h2", s).textContent), el("p", "", $("p", s).textContent));
    const limite = secoes.length - (id === "refresh-de-marca" ? 2 : 2), escolha = n === 0 ? [1, 2, 3, 4, 5, 6] : [secoes.findIndex((s, i) => i >= (id === "refresh-de-marca" ? 2 : 1) && i < limite - 1), limite - (id === "campanha-internacional" ? 2 : 1), limite];
    const abre = el("a", "mais", $(".aba span", a).textContent); abre.href = `${site}cases/${id}/`;
    const fala = el("p", "", $(".case-resumo", a).textContent), caminho = n === 0 ? document.adoptNode($(".caminho", doc)) : null;
    const partes = el("div", "case-partes", ...(n ? [fala] : []), ...escolha.filter((i) => secoes[i]).map((i) => parte(secoes[i])), ...(n ? [abre] : []));
    return el("article", `case-folha${n ? "" : " inteiro"}`, el("div", "case-cima", $(".chave", a).cloneNode(true), el("div", "", $(".origem", a).cloneNode(true), $(".case-titulo", a).cloneNode(true))),
      el("div", "case-meio-folha", imagem($("video", a).poster), ...(n ? [] : [fala, caminho]), partes, ...(n ? [] : [abre])));
  }));
  const cases = el("section", "secao", $("#cases > header").cloneNode(true)); cases.id = "cases";
  folha("", cases, cartoes[0]); folha("folga", cartoes[1], cartoes[2]); folha("folga", cartoes[3], cartoes[4]);

  const proj = copia("#projects"), grupos = [...proj.querySelectorAll(".grupo")]; grupos[2].remove();
  folha("", proj); folha("", el("section", "secao", grupos[2]), como);
  folha("clara", copia("#experience"));
  folha("", copia("#skills"), el("div", "clara bloco-claro", copia("#leadership")));
  folha("", copia("#education"));
  const contato = copia("#contact"); $(".mensagem", contato).remove();
  const fim = folha("ultima", copia("#about"), principios, contato); fim.append(el("div", "fecho", copia(".direitos"), copia(".rodape-marca")));

  // Links: o que é do site vira endereço completo; o que está no PDF continua interno.
  pdf.querySelectorAll("a[href]").forEach((a) => {
    const bruto = a.getAttribute("href"); if (bruto.startsWith("#")) return;
    const u = new URL(bruto, location.href); if (u.origin === location.origin) a.href = new URL(u.pathname.slice(1), site.replace(/(en|es|it|fr)\/$/, "")).href + u.search + u.hash;
  });
  pdf.querySelectorAll('a[href^="#ref"]').forEach((a) => a.remove());
  pdf.querySelectorAll("img").forEach((img) => { img.loading = "eager"; img.src = img.src; });
  document.querySelectorAll("body > :not(script):not(style):not(.sprite)").forEach((e) => e.remove());
  document.body.append(pdf); document.body.classList.add("montado");
  await Promise.all([...pdf.querySelectorAll("img")].map((img) => img.decode().catch(() => 0)));

  // WebP entra sem compressão no PDF: tudo que não é SVG vira JPEG, no tamanho em que aparece. As logos são PNG sem fundo e ficam como estão.
  await Promise.all([...pdf.querySelectorAll("img")].filter((img) => img.naturalWidth && !img.classList.contains("logo") && !/^data:|\.svg/.test(img.src)).map(async (img) => {
    const l = Math.min(img.naturalWidth, Math.round(img.getBoundingClientRect().width * 1.8)), t = el("canvas"); t.width = l; t.height = Math.round(l * img.naturalHeight / img.naturalWidth);
    const p = t.getContext("2d"); p.fillStyle = "#fff"; p.fillRect(0, 0, t.width, t.height); p.drawImage(img, 0, 0, t.width, t.height); img.src = t.toDataURL("image/jpeg", .84); await img.decode();
  }));

  // Texto maior que a página encolhe até caber.
  const todas = [...pdf.children];
  return todas.map((f, i) => {
    if (i && !f.classList.contains("ultima")) f.append(el("p", "numero-folha", el("span", "", `${i + 1} / ${todas.length}`)));
    const d = $(".dentro", f); if (!d) return "capa";
    const area = 1754 - 72 - ($(".fecho", f)?.offsetHeight ?? 60) - 24; let z = 1;
    while (d.getBoundingClientRect().height > area && z > .7) { z -= .01; d.style.zoom = z; }
    return `${Math.round(d.getBoundingClientRect().height)}/${area} ${z.toFixed(2)}`;
  });
}, quadros);

await pagina.emulateMedia({ media: "screen" });
await pagina.pdf({ path: saida, width: "210mm", height: "297mm", scale: 793.7 / LARGURA, printBackground: true, tagged: true, outline: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await navegador.close();
servidor.close();
console.log(`${saida} pronto: ${folhas.length} páginas (${folhas.join(", ")})`);
