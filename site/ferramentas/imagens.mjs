// Gera as imagens que dependem de um navegador: capas de compartilhamento, foto da abertura (para quem não tem WebGL)
// e o ícone em PNG. Uso: python3 site/construir.py --destino /tmp/site && node site/ferramentas/imagens.mjs /tmp/site
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const site = path.resolve(process.argv[2] ?? ".");
const destino = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../imagens");
const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json" };

// As cenas 3D são módulos, e módulo não carrega de file://.
const servidor = createServer(async (pedido, resposta) => {
  let caminho = path.join(site, decodeURIComponent(new URL(pedido.url, "http://x").pathname));
  if (caminho.endsWith("/") || !path.extname(caminho)) caminho = path.join(caminho, "index.html");
  try {
    const corpo = await readFile(caminho);
    resposta.writeHead(200, { "content-type": TIPOS[path.extname(caminho)] ?? "application/octet-stream" }).end(corpo);
  } catch { resposta.writeHead(404).end(); }
});
await new Promise((pronto) => servidor.listen(0, "127.0.0.1", pronto));
const raiz = `http://127.0.0.1:${servidor.address().port}/`;
const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

async function abrir(idioma, largura, altura, estilo) {
  const aba = await navegador.newPage({ viewport: { width: largura, height: altura }, reducedMotion: "reduce" });
  await aba.route("**/*", (rota) => (rota.request().url().startsWith(raiz) ? rota.continue() : rota.abort()));
  await aba.goto(raiz + (idioma === "pt" ? "" : `${idioma}/`));
  await aba.addStyleTag({ content: `.topo, .acoes, .disciplinas, .bit, .pular { display: none !important; } ${estilo}` });
  await aba.waitForFunction(() => document.querySelector(".cena-abertura").cena, null, { timeout: 60000 });
  await aba.evaluate(async () => { await document.fonts.ready; });
  await aba.waitForTimeout(1200);
  await aba.evaluate(() => document.querySelector(".cena-abertura").cena.instante(11, 0));
  return aba;
}

const so = process.argv[3];
if (!so || so === "capas") for (const idioma of ["pt", "en", "es", "it", "fr"]) {
  const aba = await abrir(idioma, 1200, 630, `
    .abertura { height: 630px; min-height: 0; margin: 0; padding: 0 0 0 60px; border-radius: 0; grid-template-columns: 1.12fr 1fr; gap: 0; }
    .abertura-texto { display: none; }
    .abertura-palco { margin: 24px 20px 24px 0; }
    .cena-abertura::after { display: none; }
    .fala { align-self: end; padding: 0 0 52px; }
    .fala .rotulo { font-size: 17px; }
    .fala h1 { margin: 0; font-size: 45px; }
    .capa-selo { position: absolute; left: 60px; top: 50px; z-index: 5; color: #f4f2ee; font-size: 27px; }`);
  await aba.evaluate(() => { const selo = document.querySelector(".rodape .selo").cloneNode(true); selo.classList.add("capa-selo"); document.querySelector(".abertura").append(selo); });
  await aba.screenshot({ path: path.join(destino, `compartilhar-${idioma}.jpg`), type: "jpeg", quality: 86 });
  await aba.close();
}

if (!so || so === "abertura") {
  const aba = await abrir("pt", 1600, 1000, `
    .abertura { height: 1000px; min-height: 0; max-height: none; margin: 0; border-radius: 0; }
    .fala { visibility: hidden; } .cena-abertura::after { display: none; }`);
  await aba.screenshot({ path: path.join(destino, "abertura.jpg"), type: "jpeg", quality: 82 });
  await aba.close();
}

if (!so || so === "icone") {
  const aba = await navegador.newPage({ viewport: { width: 180, height: 180 } });
  const svg = await readFile(path.join(destino, "icone.svg"), "utf8");
  await aba.setContent(`<style>body{margin:0;background:#f4f2ee}img{display:block;width:132px;margin:24px}</style><img src="data:image/svg+xml,${encodeURIComponent(svg)}">`);
  await aba.waitForTimeout(200);
  await aba.screenshot({ path: path.join(destino, "icone-180.png") });
}
await navegador.close();
servidor.close();
