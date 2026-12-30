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

// Sem WebGL, as páginas usam a reserva, e os testes de uso ficam rápidos. As cenas 3D são testadas à parte.
const navegador = await chromium.launch({ args: ["--disable-3d-apis"] });
const com3d = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const SO = process.argv[3];
let falhas = 0;
async function teste(nome, corpo, { em = navegador, ...opcoes } = {}) {
  if (SO && !nome.includes(SO)) return;
  const contexto = await em.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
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

// A barra só mostra os links com o ponteiro sobre o disco.
const pelaBarra = async (pagina, link) => {
  await pagina.mouse.move(5, 500);
  await pagina.hover(".topo .marca");
  await pagina.click(".topo " + link);
};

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
  await pagina.goto(BASE + "cases/smart-fit/");
  for (const largura of [390, 1024, 1440]) {
    await pagina.setViewportSize({ width: largura, height: 900 });
    await pagina.waitForTimeout(80);
    const quadros = await pagina.$eval("[data-campo] path", (traco) => traco.getAttribute("d").split("M").length - 1);
    assert.equal(quadros, 762);
  }
});

await teste("a abertura desenha a cena 3D e não cita a Camila", async (pagina) => {
  await pagina.goto(BASE);
  await pagina.waitForSelector(".cena-abertura.cena-viva canvas", { timeout: 60000 });
  assert.ok(await pagina.$eval(".cena-abertura canvas", (tela) => tela.width > 300 && tela.height > 300));
  assert.equal(await pagina.locator(".abertura img").count(), 0);
  assert.ok(!(await pagina.textContent(".abertura")).includes("Camila"));
}, { em: com3d });

await teste("cada cena 3D liga quando chega à tela", async (pagina) => {
  await pagina.goto(BASE);
  for (const cena of ["frentes", "resultados", "processo"]) {
    await pagina.$eval(`[data-cena="${cena}"]`, (quadro) => quadro.scrollIntoView({ block: "center", behavior: "instant" }));
    await pagina.waitForSelector(`[data-cena="${cena}"].cena-viva`, { timeout: 60000 });
  }
}, { em: com3d, reducedMotion: "reduce", viewport: { width: 1000, height: 700 } });

await teste("sem WebGL, a abertura mostra a foto dela e os resultados mostram as barras", async (pagina) => {
  await pagina.goto(BASE);
  await pagina.waitForSelector(".cena-abertura .capa");
  assert.ok(await pagina.$eval(".cena-abertura .capa", async (img) => { await img.decode(); return img.naturalWidth > 0; }));
  assert.equal(await pagina.locator(".paineis .barras:visible").count(), 5);
});

await teste("a rolagem escolhe a frente, e a lista de etapas obedece ao clique", async (pagina) => {
  await pagina.goto(BASE);
  await pagina.$eval(".pilares > li:nth-child(5)", (li) => li.scrollIntoView({ block: "center", behavior: "instant" }));
  await pagina.waitForFunction(() => document.querySelector(".pilares > li:nth-child(5)").classList.contains("ativa"));
  assert.equal(await pagina.getAttribute(".cena-frentes", "data-etapa"), "4");
  await pagina.click(".etapas li:nth-child(6) button");
  assert.equal(await pagina.getAttribute(".etapas li:nth-child(6) button", "aria-pressed"), "true");
  assert.equal(await pagina.getAttribute(".cena-processo", "data-etapa"), "5");
});

await teste("cada case tem o seu filme, com capa", async (pagina) => {
  await pagina.goto(BASE);
  const filmes = await pagina.$$eval(".case-cartao .filme", (fs) => fs.map((f) => [f.poster, ...[...f.querySelectorAll("source")].map((s) => s.src)]));
  assert.equal(filmes.length, 5);
  for (const endereco of filmes.flat()) assert.equal((await pagina.request.get(endereco)).status(), 200, endereco);
});

await teste("site e cases levam o selo e o copyright do autor", async (pagina) => {
  for (const caminho of ["", "en/cases/smart-fit/"]) {
    await pagina.goto(BASE + caminho);
    assert.match(await pagina.textContent(".direitos"), /© 2026 Vitor Guedes/);
    assert.ok(await pagina.locator(".topo .selo").count());
  }
  assert.ok(await pagina.locator(".assinado .selo").count());
  await pagina.goto(BASE);
  assert.equal(await pagina.locator(".projeto .autoria .selo").count(), await pagina.locator(".projeto").count());
});

await teste("os projetos abrem o site numa guia nova", async (pagina) => {
  await pagina.goto(BASE);
  const links = await pagina.$$eval(".projeto h4 a", (as) => as.map((a) => [a.target, a.rel]));
  assert.ok(links.length > 0);
  for (const [alvo, rel] of links) {
    assert.equal(alvo, "_blank");
    assert.ok(rel.includes("noopener"));
  }
});

await teste("a formação mostra a carta e o logo de cada instituição ao lado do nome", async (pagina) => {
  await pagina.goto(BASE + "#education");
  const carta = pagina.locator(".carta img");
  await carta.scrollIntoViewIfNeeded();
  assert.ok(await carta.evaluate((img) => img.complete && img.naturalWidth > 0));
  assert.equal(await pagina.locator(".instituicoes").count(), 0);
  assert.equal(await pagina.locator(".certificados li").count(), await pagina.locator(".certificados li .logos img").evaluateAll((imgs) => new Set(imgs.map((i) => i.closest("li"))).size));
  const logos = pagina.locator("#education img.logo");
  assert.ok((await logos.count()) >= 9);
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded();
    await logo.evaluate((img) => img.decode());
    assert.ok(await logo.evaluate((img) => img.naturalWidth > 0), await logo.getAttribute("src"));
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

for (const [nome, width, height] of [["em pé", 390, 844], ["em pé, tela pequena", 320, 640], ["deitado", 844, 390], ["tablet", 768, 1024]]) {
  await teste(`celular ${nome}: nada passa da tela, e a logo e o Bit saem da frente ao descer`, async (pagina) => {
    await pagina.goto(BASE);
    assert.ok(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    // Os cinco resultados cabem na largura da tela, sem rolar para o lado.
    assert.ok(await pagina.$$eval(".paineis article", (as) => as.length === 5 && as.every((a) => { const r = a.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })));
    const disco = await pagina.$eval(".gaveta summary", (e) => { const r = e.getBoundingClientRect(); return [r.left, r.width]; });
    assert.ok(disco[0] >= 4 && disco[0] <= 28 && disco[1] >= 44, `disco em ${disco}`);
    const topo = () => pagina.$eval(".topo", (e) => e.getBoundingClientRect().bottom);
    await pagina.evaluate(() => scrollTo({ top: 1200, behavior: "instant" }));
    await pagina.waitForFunction(() => document.querySelector(".topo").getBoundingClientRect().bottom <= 0);
    await pagina.evaluate(() => scrollTo({ top: 900, behavior: "instant" }));
    await pagina.waitForFunction(() => document.querySelector(".topo").getBoundingClientRect().top >= 8);
    assert.ok(await topo() > 40);
    if (width > height) {
      const [texto, cena] = await pagina.evaluate(() => [".fala", ".abertura-palco"].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left, r.right]; }));
      assert.ok(cena[0] >= texto[1] - 40, "deitado, a cena fica ao lado do texto");
    }
  }, { viewport: { width, height }, hasTouch: true, isMobile: true });
}

await teste("a barra é só o disco, abre com o ponteiro sem tirar a logo do lugar e fecha ao sair", async (pagina) => {
  await pagina.goto(BASE);
  const largura = () => pagina.$eval(".topo", (e) => Math.round(e.getBoundingClientRect().width));
  const centro = () => pagina.$eval(".topo .marca", (e) => { const r = e.getBoundingClientRect(); return Math.round(r.x + r.width / 2); });
  const antes = await centro();
  assert.equal(await largura(), 48);
  assert.ok(await pagina.evaluate(() => document.querySelector(".topo").getBoundingClientRect().right <= document.querySelector(".fala h1").getBoundingClientRect().left), "o disco cobre o texto");
  await pagina.hover(".topo .marca");
  await pagina.waitForFunction(() => document.querySelector(".topo").getBoundingClientRect().width > 700);
  await pagina.waitForTimeout(700);
  assert.ok(Math.abs(await centro() - antes) <= 1, "a logo saiu do lugar");
  await pagina.click('.topo .secoes a[href="#education"]');
  assert.ok(pagina.url().endsWith("#education"));
  await pagina.mouse.move(640, 700);
  await pagina.waitForFunction(() => Math.round(document.querySelector(".topo").getBoundingClientRect().width) === 48);
}, { viewport: { width: 1280, height: 800 } });

await teste("trocar de idioma mantém a página e a seção", async (pagina) => {
  await pagina.goto(BASE + "cases/smart-fit/");
  await pelaBarra(pagina, '.idiomas a[lang="fr"]');
  await pagina.waitForURL("**/fr/cases/smart-fit/");
  assert.equal(await pagina.evaluate(() => localStorage.getItem("vg-lang")), "fr");
  await pagina.goto(BASE + "en/#projects");
  await pelaBarra(pagina, '.idiomas a[lang="it"]');
  await pagina.waitForURL("**/it/#projects");
});

await teste("quem já escolheu um idioma cai nele; português continua acessível", async (pagina) => {
  await pagina.goto(BASE + "en/");
  await pagina.goto("about:blank");
  await pagina.goto(BASE);
  await pagina.waitForURL("**/en/");
  await pelaBarra(pagina, '.idiomas a[data-idioma-alvo="pt"]');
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

// Bit: o robô do canto responde pelo banco do idioma da página e recusa o que não é carreira.
const ultimaResposta = (pagina) => pagina.$eval(".bit-conversa", (c) => {
  const baloes = c.querySelectorAll(".bit-ele:not(.bit-digitando)");
  return baloes[baloes.length - 1].textContent;
});
async function perguntar(pagina, texto) {
  const antes = await pagina.$$eval(".bit-conversa .bit-ele", (b) => b.length);
  await pagina.fill("#bit-pergunta", texto);
  await pagina.keyboard.press("Enter");
  await pagina.waitForFunction((n) => document.querySelectorAll(".bit-conversa .bit-ele:not(.bit-digitando)").length > n, antes);
  return ultimaResposta(pagina);
}

const abrirBit = async (pagina) => {
  await pagina.click(".bit-lancar");
  await pagina.waitForSelector(".bit-lancar[aria-expanded=\"true\"]");
};

await teste("Bit abre, conversa, entende erro, recusa salário e fecha com Esc", async (pagina) => {
  await pagina.goto(BASE);
  await abrirBit(pagina);
  assert.equal(await pagina.getAttribute(".bit-painel", "role"), "dialog");
  assert.equal(await pagina.evaluate(() => document.activeElement.id), "bit-pergunta");
  assert.ok((await ultimaResposta(pagina)).includes("Bit"));

  assert.ok((await perguntar(pagina, "onde ele estudow?")).includes("UNIJORGE"));
  assert.ok((await perguntar(pagina, "me conta do contraprova")).includes("n8n"));
  assert.ok((await perguntar(pagina, "Quanto ele ganha na Camila?")).includes("não está publicada"));
  const links = await pagina.$$eval(".bit-ele:nth-last-child(1 of .bit-ele) a", (as) => as.map((a) => a.getAttribute("href")));
  assert.ok(links.includes("whatsapp/") && links.includes("mailto:vitordbguedes@gmail.com"), links.join(" "));
  // O número não é público: nem no texto, nem no endereço.
  await perguntar(pagina, "qual o telefone dele?");
  assert.ok(!/wa\.me|\d{8,}/.test(await pagina.$eval(".bit-conversa", (c) => c.innerHTML)));

  await pagina.keyboard.press("Escape");
  await pagina.waitForSelector(".bit-lancar[aria-expanded=\"false\"]");
  assert.equal(await pagina.evaluate(() => document.activeElement.className), "bit-lancar");

  // A conversa continua na outra página do mesmo idioma, até alguém recomeçar.
  await pagina.goto(BASE + "cases/smart-fit/");
  await abrirBit(pagina);
  assert.ok((await pagina.textContent(".bit-conversa")).includes("onde ele estudow?"));
  await pagina.click('[data-acao="recomecar"]');
  assert.equal(await pagina.$$eval(".bit-conversa .bit-msg", (m) => m.length), 1);
});

await teste("Bit responde e recusa nas cinco línguas, com links que existem", async (pagina) => {
  const casos = { "": ["onde ele estudou?", "Qual a pretensão salarial?"], "en/": ["where did he study?", "what is his salary"],
    "es/": ["¿dónde estudió?", "¿cuánto gana?"], "it/": ["dove ha studiato?", "quanto guadagna?"],
    "fr/": ["où a-t-il étudié ?", "combien gagne-t-il ?"] };
  for (const [idioma, [estudo, salario]] of Object.entries(casos)) {
    await pagina.goto(BASE + idioma);
    await abrirBit(pagina);
    assert.ok((await perguntar(pagina, estudo)).includes("UNIJORGE"), idioma);
    await perguntar(pagina, salario);
    const links = await pagina.$$eval(".bit-ele:nth-last-child(1 of .bit-ele) a", (as) => as.map((a) => a.href));
    assert.ok(links.includes("mailto:vitordbguedes@gmail.com"), `${idioma} ${links}`);
    for (const link of links.filter((l) => l.startsWith(BASE))) {
      assert.equal((await pagina.request.get(link)).status(), 200, link);
    }
  }
});

await teste("Bit sugere perguntas prontas, que um clique envia, e aponta um case ou projeto", async (pagina) => {
  await pagina.goto(BASE);
  await abrirBit(pagina);
  const pronta = pagina.locator(".bit-sugestoes button").nth(1), texto = await pronta.textContent();
  assert.ok(await pagina.locator(".bit-sugestoes button").count() <= 3);
  await pronta.click();
  await pagina.waitForSelector(".bit-ir");
  assert.ok((await pagina.textContent(".bit-conversa")).includes(texto));
  const destino = await pagina.$eval(".bit-ir", (a) => a.href);
  if (destino.startsWith(BASE)) assert.equal((await pagina.request.get(destino)).status(), 200, destino);
  assert.equal(await pagina.locator(".bit-sugestoes").count(), 1);
});

await teste("no celular, Bit ocupa a tela sem rolar para o lado e fecha com Esc", async (pagina) => {
  await pagina.goto(BASE + "es/");
  for (const largura of [320, 390]) {
    await pagina.setViewportSize({ width: largura, height: 740 });
    await pagina.click(".bit-lancar");
    await pagina.waitForSelector(".bit-lancar[aria-expanded=\"true\"]");
    await pagina.waitForTimeout(400);
    const caixa = await pagina.$eval(".bit-painel", (p) => p.getBoundingClientRect().toJSON());
    assert.equal(Math.round(caixa.width), largura);
    assert.equal(await pagina.getAttribute(".bit-painel", "aria-modal"), "true");
    assert.ok((await perguntar(pagina, "¿dónde estudió?")).includes("UNIJORGE"));
    const sobra = await pagina.evaluate(() => [document.documentElement.scrollWidth - document.documentElement.clientWidth,
      document.querySelector(".bit-painel").scrollWidth - document.querySelector(".bit-painel").clientWidth]);
    assert.deepEqual(sobra, [0, 0], `${largura} px`);
    await pagina.keyboard.press("Escape");
    await pagina.waitForSelector(".bit-lancar[aria-expanded=\"false\"]");
  }
}, { viewport: { width: 390, height: 740 }, hasTouch: true });

await teste("com movimento reduzido, Bit responde sem animar palavra por palavra", async (pagina) => {
  await pagina.goto(BASE + "fr/");
  await abrirBit(pagina);
  assert.ok((await perguntar(pagina, "où a-t-il étudié ?")).includes("UNIJORGE"));
  assert.equal(await pagina.$$eval(".bit-palavra", (p) => p.length), 0);
}, { reducedMotion: "reduce" });

await teste("sem JavaScript, o conteúdo e o menu continuam lá", async (pagina) => {
  await pagina.goto(BASE);
  assert.ok(await pagina.isVisible("h1"));
  assert.ok((await pagina.textContent("main")).includes("762"));
  await pagina.goto(BASE + "cases/smart-fit/");
  assert.ok(await pagina.isVisible("h1"));
}, { javaScriptEnabled: false });

await navegador.close();
await com3d.close();
servidor.close();
console.log(falhas ? `${falhas} falha(s)` : "tudo certo");
process.exit(falhas ? 1 : 0);
