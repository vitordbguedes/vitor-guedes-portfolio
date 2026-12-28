// Gera as imagens que dependem de um navegador: ícone em PNG e capas de compartilhamento.
// Uso: python3 site/construir.py --destino /tmp/site && node site/ferramentas/imagens.mjs /tmp/site
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const site = path.resolve(process.argv[2] ?? ".");
const destino = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../imagens");
const navegador = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--allow-file-access-from-files"] });

// Capas: a própria abertura do site, em 1200 × 630, sem menu nem botões.
for (const idioma of ["pt", "en", "es", "it", "fr"]) {
  const pagina = path.join(site, idioma === "pt" ? "" : idioma, "index.html");
  if (!existsSync(pagina)) continue;
  const aba = await navegador.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "light", reducedMotion: "reduce" });
  await aba.route("**/*", (rota) => (rota.request().url().startsWith("file:") ? rota.continue() : rota.abort()));
  await aba.goto(pathToFileURL(pagina).href);
  await aba.addStyleTag({ content: `
    .topo, .acoes, .icones, .fala > p:not(.rotulo), .perguntar, .camadas { display: none !important; }
    .abertura { min-height: 0; height: 630px; grid-template-columns: 1.15fr 1fr; }
    .fala { justify-content: flex-end; padding: 0 24px 56px 60px; }
    .fala::before { content: "Vitor Guedes"; margin: 52px 0 auto; color: #fff; font-size: 30px; font-weight: 640; letter-spacing: -.01em; }
    .fala h1 { margin: 0; font-size: 50px; }` });
  await aba.evaluate(async () => { await document.fonts.ready; });
  await aba.waitForTimeout(300);
  await aba.screenshot({ path: path.join(destino, `compartilhar-${idioma}.jpg`), type: "jpeg", quality: 86 });
  await aba.close();
}

const aba = await navegador.newPage({ viewport: { width: 180, height: 180 } });
await aba.setContent(`<style>body{margin:0}img{display:block;width:180px}</style>`);
await aba.evaluate(async (svg) => { const i = new Image(); i.src = svg; await i.decode(); document.body.append(i); },
  "data:image/svg+xml," + encodeURIComponent((await import("node:fs")).readFileSync(path.join(destino, "icone.svg"), "utf8")));
await aba.screenshot({ path: path.join(destino, "icone-180.png") });
await navegador.close();
