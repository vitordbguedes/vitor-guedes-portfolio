// Gera o PDF do portfólio: a página inicial e os cinco cases em um arquivo A4.
//   python3 site/construir.py --destino /tmp/site
//   NODE_PATH=$(npm root -g) node site/ferramentas/pdf.mjs /tmp/site Vitor-Guedes-Portfolio.pdf [idioma]
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const [pasta, saida, idioma = "pt"] = process.argv.slice(2);
if (!pasta || !saida) throw new Error("Uso: pdf.mjs <pasta do site> <arquivo.pdf> [idioma]");

const CASES = ["smart-fit", "refresh-de-marca", "mcdonalds-grammys", "campanha-internacional", "premio-prisma"];
const ESCALA = 0.7;
// Área útil do A4 com as margens da folha de estilo, na escala do PDF: o desenho sai na largura em que vai ser impresso.
const LARGURA = Math.round(((210 - 24) / 25.4) * 96 / ESCALA);

const raiz = pathToFileURL(resolve(pasta) + "/").href + (idioma === "pt" ? "" : `${idioma}/`);
const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--allow-file-access-from-files"] });
const contexto = await navegador.newContext({ viewport: { width: LARGURA, height: 1500 }, colorScheme: "light", reducedMotion: "reduce" });

const partes = [];
let desenho = "";
for (const id of CASES) {
  const pagina = await contexto.newPage();
  await pagina.goto(`${raiz}cases/${id}/index.html`);
  desenho ||= await pagina.evaluate(() => (window.desenharCampo ? String(window.desenharCampo) : ""));
  partes.push(await pagina.evaluate(() => {
    document.querySelectorAll("img").forEach((img) => { img.src = img.src; img.loading = "eager"; });
    document.querySelectorAll("a[href]").forEach((a) => { a.href = a.href; });
    return document.querySelector("article.case").outerHTML;
  }));
  await pagina.close();
}

const pagina = await contexto.newPage();
await pagina.goto(`${raiz}index.html`);
await pagina.emulateMedia({ media: "print", colorScheme: "light", reducedMotion: "reduce" });
await pagina.evaluate((cases) => {
  document.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
  const notas = document.querySelector("#notas, .notas")?.closest(".secao");
  const bloco = document.createElement("div");
  bloco.innerHTML = cases.map((html) => `<div class="impresso">${html}</div>`).join("");
  document.querySelector("main").append(...bloco.children);
  if (notas) notas.style.breakAfter = "auto";
  // No papel, link interno não leva a lugar nenhum: fica só o texto.
  const site = document.querySelector('link[rel="canonical"]').href;
  document.querySelectorAll("a[href]").forEach((a) => {
    if (a.href.startsWith("file:") && !a.getAttribute("href").startsWith("#")) a.href = site + "cases/" + (a.href.split("/cases/")[1] || "").replace("index.html", "");
  });
}, partes);
await pagina.evaluate(async (desenho) => {
  if (!window.desenharCampo && desenho) window.desenharCampo = (0, eval)(`(${desenho})`);
  await document.fonts.ready;
  await Promise.all([...document.images].map((img) => (img.complete ? 0 : new Promise((ok) => { img.onload = img.onerror = ok; }))));
  document.querySelectorAll("[data-campo]").forEach((campo) => window.desenharCampo(campo));
  // O filtro de cinza do CSS faz o navegador gravar a foto sem compressão. Aqui ela já entra cinza, em JPEG.
  await Promise.all([...document.querySelectorAll(".pb img")].map(async (img) => {
    const largura = Math.min(img.naturalWidth, 1400);
    const tela = Object.assign(document.createElement("canvas"), { width: largura, height: Math.round(largura * img.naturalHeight / img.naturalWidth) });
    const pincel = tela.getContext("2d");
    pincel.filter = "grayscale(1)";
    pincel.drawImage(img, 0, 0, tela.width, tela.height);
    img.style.filter = "none";
    img.src = tela.toDataURL("image/jpeg", 0.84);
    await img.decode();
  }));
}, desenho);
await pagina.pdf({
  path: saida, format: "A4", scale: ESCALA, printBackground: true, tagged: true, outline: true,
  margin: { top: "13mm", right: "12mm", bottom: "15mm", left: "12mm" },
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="width:100%;padding:0 12mm;font:7px Helvetica,Arial,sans-serif;color:#565d65;display:flex;justify-content:space-between"><span>Vitor Guedes</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
});
await navegador.close();
console.log(`${saida} pronto`);
