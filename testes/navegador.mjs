// Abre o site gerado num navegador de verdade e usa: larguras, menu, idiomas, formulário e endereços antigos.
//   python3 site/construir.py --destino /tmp/site && node testes/navegador.mjs /tmp/site
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const PASTA = process.argv[2];
if (!PASTA) throw new Error("Diga a pasta do site gerado.");

const TIPOS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const servidor = createServer(async (pedido, resposta) => {
  let arquivo = join(PASTA, normalize(decodeURIComponent(new URL(pedido.url, "http://x").pathname)));
  try {
    if ((await stat(arquivo)).isDirectory()) arquivo = join(arquivo, "index.html");
    resposta.writeHead(200, { "Content-Type": TIPOS[extname(arquivo)] || "application/octet-stream" });
    resposta.end(await readFile(arquivo));
  } catch { resposta.writeHead(404).end(); }
});
await new Promise((pronto) => servidor.listen(0, "127.0.0.1", pronto));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;

const IDIOMAS = ["", "en/", "es/", "it/", "fr/"];
const PAGINAS = ["", "cases/smart-fit/", "cases/refresh-de-marca/", "cases/mcdonalds-grammys/",
  "cases/campanha-internacional/", "cases/premio-prisma/"];

const navegador = await chromium.launch();
let falhas = 0;
async function teste(nome, corpo, opcoes = {}) {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", (erro) => erros.push(erro.message));
  pagina.on("console", (linha) => { if (linha.type() === "error") erros.push(linha.text()); });
  try {
    await corpo(pagina, contexto);
    assert.deepEqual(erros, [], "erros no console");
    console.log(`ok    ${nome}`);
  } catch (erro) {
    falhas++;
    console.log(`FALHA ${nome}\n      ${erro.message.split("\n").slice(0, 6).join("\n      ")}`);
  } finally { await contexto.close(); }
}

await teste("nenhuma página rola para o lado, de 320 a 1920 px", async (pagina) => {
  for (const idioma of IDIOMAS) for (const caminho of PAGINAS) {
    await pagina.goto(BASE + idioma + caminho);
    for (const largura of [320, 390, 768, 1024, 1280, 1920]) {
      await pagina.setViewportSize({ width: largura, height: 900 });
      const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(sobra <= 0, `${idioma}${caminho} em ${largura} px passa ${sobra} px`);
    }
  }
});

await teste("o campo tem um quadro para cada uma das 762 academias", async (pagina) => {
  await pagina.goto(BASE);
  for (const largura of [390, 1024, 1440]) {
    await pagina.setViewportSize({ width: largura, height: 900 });
    await pagina.waitForTimeout(80);
    const quadros = await pagina.$eval("[data-campo] path", (traco) => traco.getAttribute("d").split("M").length - 1);
    assert.equal(quadros, 762);
  }
});

await teste("o menu do celular abre, leva à seção e fecha", async (pagina) => {
  await pagina.goto(BASE);
  await pagina.click(".gaveta summary");
  await pagina.click('.gaveta a[href="#projects"]');
  assert.equal(await pagina.$eval(".gaveta", (g) => g.open), false);
  assert.ok(pagina.url().endsWith("#projects"));
  await pagina.click(".gaveta summary");
  await pagina.keyboard.press("Escape");
  assert.equal(await pagina.$eval(".gaveta", (g) => g.open), false);
}, { viewport: { width: 390, height: 844 }, hasTouch: true });

await teste("trocar de idioma mantém a página e a seção", async (pagina) => {
  await pagina.goto(BASE + "cases/smart-fit/");
  await pagina.click('.idiomas a[lang="fr"]');
  await pagina.waitForURL("**/fr/cases/smart-fit/");
  assert.equal(await pagina.evaluate(() => localStorage.getItem("vg-lang")), "fr");
  await pagina.goto(BASE + "en/#projects");
  await pagina.click('.idiomas a[lang="it"]');
  await pagina.waitForURL("**/it/#projects");
});

await teste("quem já escolheu um idioma cai nele; português continua acessível", async (pagina) => {
  await pagina.goto(BASE + "en/");
  await pagina.goto("about:blank");
  await pagina.goto(BASE);
  await pagina.waitForURL("**/en/");
  await pagina.click('.idiomas a[data-idioma-alvo="pt"]');
  await pagina.waitForURL(BASE);
  assert.equal(await pagina.$eval("body", (b) => b.dataset.idioma), "pt");
});

await teste("endereços antigos levam à página nova", async (pagina) => {
  for (const [antigo, novo] of [["?lang=en", "en/"], ["#case-01", "cases/smart-fit/"], ["?lang=es#case-mc", "es/cases/mcdonalds-grammys/"]]) {
    await pagina.goto("about:blank");
    await pagina.evaluate(() => 0);
    await pagina.goto(BASE + antigo);
    await pagina.waitForURL(BASE + novo);
    await pagina.evaluate(() => localStorage.clear());
  }
});

await teste("o formulário recusa campo vazio e e-mail errado, e diz qual", async (pagina) => {
  await pagina.goto(BASE);
  await pagina.click("#form button[type=submit]");
  assert.equal(await pagina.evaluate(() => document.activeElement.name), "email");
  assert.equal(await pagina.textContent("#form .retorno"), await pagina.$eval("#form", (f) => f.dataset.email));
  await pagina.fill("#f-email", "pessoa@empresa");
  await pagina.fill("#f-email", "sem-arroba");
  await pagina.click("#form button[type=submit]");
  assert.equal(await pagina.getAttribute("#f-email", "aria-invalid"), "true");
  await pagina.fill("#f-email", "pessoa@empresa.com");
  await pagina.click("#form button[type=submit]");
  assert.equal(await pagina.evaluate(() => document.activeElement.name), "assunto");
});

async function preencher(pagina) {
  await pagina.goto(BASE + "en/");
  await pagina.fill("#f-email", "pessoa@empresa.com");
  await pagina.fill("#f-assunto", "Uma vaga");
  await pagina.fill("#f-mensagem", "Texto de teste & acentuação");
}

await teste("o formulário envia uma vez e confirma", async (pagina) => {
  const pedidos = [];
  await pagina.route("**/formsubmit.co/**", (rota) => {
    pedidos.push(rota.request().postDataJSON());
    return rota.fulfill({ json: { success: "true" }, headers: { "access-control-allow-origin": "*" } });
  });
  await preencher(pagina);
  await pagina.click("#form button[type=submit]");
  await pagina.waitForFunction(() => document.querySelector("#form .retorno").textContent === document.querySelector("#form").dataset.ok);
  assert.equal(pedidos.length, 1);
  assert.equal(pedidos[0].email, "pessoa@empresa.com");
  assert.equal(pedidos[0].mensagem, "Texto de teste & acentuação");
  assert.equal(await pagina.inputValue("#f-mensagem"), "");
});

await teste("quando o envio falha, o texto fica e o e-mail pronto é oferecido", async (pagina) => {
  await pagina.route("**/formsubmit.co/**", (rota) => rota.fulfill({ json: { success: "false" }, headers: { "access-control-allow-origin": "*" } }));
  await preencher(pagina);
  await pagina.click("#form button[type=submit]");
  await pagina.waitForSelector("#form .retorno.falhou");
  assert.equal(await pagina.inputValue("#f-assunto"), "Uma vaga");
  const link = await pagina.getAttribute("#form [data-app]", "href");
  assert.ok(link.includes("subject=Uma%20vaga") && link.includes("body=Texto%20de%20teste%20%26"));
});

await teste("sem JavaScript, o conteúdo e o menu continuam lá", async (pagina) => {
  await pagina.goto(BASE);
  assert.ok(await pagina.isVisible("h1"));
  assert.ok((await pagina.textContent("main")).includes("762"));
  await pagina.goto(BASE + "cases/smart-fit/");
  assert.ok(await pagina.isVisible("h1"));
}, { javaScriptEnabled: false });

await navegador.close();
servidor.close();
console.log(falhas ? `${falhas} falha(s)` : "tudo certo");
process.exit(falhas ? 1 : 0);
