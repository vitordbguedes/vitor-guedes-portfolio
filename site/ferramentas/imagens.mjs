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
  const aba = await navegador.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: "dark", reducedMotion: "reduce" });
  await aba.route("**/*", (rota) => (rota.request().url().startsWith("file:") ? rota.continue() : rota.abort()));
  await aba.goto(pathToFileURL(pagina).href);
  await aba.addStyleTag({ content: `
    .topo, .acoes, .icones, .abertura-texto, .disciplinas, .faixa-stack, .bit, .pular { display: none !important; }
    .abertura { height: 630px; margin: 0; padding: 0 0 0 60px; grid-template-columns: 1.08fr 1fr; gap: 0 28px; }
    .fala { justify-content: flex-end; padding: 0 0 56px; }
    .fala::before { content: "Vitor Guedes"; margin: 52px 0 auto; color: #fff; font-family: "Instrument Serif", serif; font-size: 44px; line-height: 1; }
    .fala .rotulo { margin-bottom: 22px; }
    .fala h1 { margin: 0; font-size: 46px; }
    .cena-abertura { min-height: 0; height: 630px; border: 0; border-radius: 0; box-shadow: none; }` });
  await aba.evaluate(async () => { await document.fonts.ready; });
  await aba.waitForTimeout(2500);
  await aba.screenshot({ path: path.join(destino, `compartilhar-${idioma}.jpg`), type: "jpeg", quality: 86 });
  await aba.close();
}

const aba = await navegador.newPage({ viewport: { width: 180, height: 180 } });
await aba.setContent(`<style>body{margin:0}img{display:block;width:180px}</style>`);
await aba.evaluate(async (svg) => { const i = new Image(); i.src = svg; await i.decode(); document.body.append(i); },
  "data:image/svg+xml," + encodeURIComponent((await import("node:fs")).readFileSync(path.join(destino, "icone.svg"), "utf8")));
await aba.screenshot({ path: path.join(destino, "icone-180.png") });
await navegador.close();
