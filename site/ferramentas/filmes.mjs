// Filmes dos cases: desenha as cenas de filmes/cenas.js quadro a quadro e grava em site/filmes.
//   node site/ferramentas/filmes.mjs [case ...]     (precisa de playwright e ffmpeg)
// Cada case ganha <id>.webm, <id>.mp4 e <id>.jpg (a capa, que também vai para a impressão).
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SAIDA = join(RAIZ, "site/filmes");
const TODOS = ["smart-fit", "refresh-de-marca", "mcdonalds-grammys", "campanha-internacional", "premio-prisma"];
const CICLO = 6, RITMO = 24, LARGURA = 1056, ALTURA = 660, CAPA = 3.9;

const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2" };
const servidor = createServer(async (pedido, resposta) => {
  const arquivo = join(RAIZ, normalize(decodeURIComponent(new URL(pedido.url, "http://x").pathname)));
  try { const corpo = await readFile(arquivo); resposta.writeHead(200, { "Content-Type": TIPOS[extname(arquivo)] || "application/octet-stream" }).end(corpo); }
  catch { resposta.writeHead(404).end(); }
});
await new Promise((pronto) => servidor.listen(0, "127.0.0.1", pronto));
await mkdir(SAIDA, { recursive: true });

const rodar = (argumentos) => new Promise((certo, errado) => {
  const p = spawn("ffmpeg", ["-y", "-loglevel", "error", ...argumentos], { stdio: ["pipe", "inherit", "inherit"] });
  p.on("close", (codigo) => (codigo ? errado(new Error(`ffmpeg saiu com ${codigo}`)) : certo()));
  p.stdin.on("error", () => {});
  rodar.entrada = p.stdin;
});

const navegador = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function filmar(id) {
  const pagina = await navegador.newPage({ viewport: { width: LARGURA, height: ALTURA } });
  pagina.on("pageerror", (erro) => { throw erro; });
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/site/ferramentas/filmes/palco.html?case=${id}`);
  await pagina.waitForFunction(() => document.querySelector("[data-cena]").cena, null, { timeout: 60000 });
  const quadro = async (t, qualidade) => Buffer.from((await pagina.evaluate(([s, q]) =>
    document.querySelector("[data-cena]").cena.instante(s).toDataURL("image/jpeg", q), [t, qualidade])).split(",")[1], "base64");
  await quadro(0, .5);
  const fim = rodar(["-f", "image2pipe", "-framerate", String(RITMO), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", join(SAIDA, `${id}.mp4`),
    "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "45", "-cpu-used", "4", "-row-mt", "1", "-pix_fmt", "yuv420p", join(SAIDA, `${id}.webm`)]);
  const entrada = rodar.entrada;
  for (let i = 0; i < CICLO * RITMO; i++) {
    const pronto = entrada.write(await quadro(i / RITMO, .93));
    if (!pronto) await new Promise((seguir) => entrada.once("drain", seguir));
  }
  entrada.end();
  await fim;
  await writeFile(join(SAIDA, `${id}.jpg`), await quadro(CAPA, .82));
  await pagina.close();
  console.log(id);
}
for (const id of process.argv.length > 2 ? process.argv.slice(2) : TODOS) await filmar(id);
await navegador.close();
servidor.close();
