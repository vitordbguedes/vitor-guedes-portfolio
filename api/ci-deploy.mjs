// Publica o vitor-api no Cloudflare a partir do GitHub Actions.
// Cria o KV se ainda não existir, envia os segredos, registra o webhook do Telegram
// e grava a URL da API em assets/js/api-config.js para o site usar.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";

const W = "npx --yes wrangler@3";
const run = (cmd, opts = {}) => execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "inherit"], ...opts });

// 1. KV
let list = [];
try { list = JSON.parse(run(`${W} kv namespace list`)); } catch (e) { console.log("kv list falhou, tentando criar"); }
let ns = list.find(n => n.title === "vitor-api-VG");
if (!ns) {
  const out = run(`${W} kv namespace create VG`);
  const m = out.match(/id\s*=\s*"([a-f0-9]+)"/) || out.match(/"id":\s*"([a-f0-9]+)"/);
  if (!m) { console.log(out); throw new Error("não consegui criar o KV"); }
  ns = { id: m[1] };
}
writeFileSync("wrangler.toml", readFileSync("wrangler.toml", "utf8").replace("__KV_ID__", ns.id));

// 2. deploy
const out = run(`${W} deploy`);
console.log(out);
const url = (out.match(/https:\/\/[^\s]+\.workers\.dev/) || [])[0];
if (!url) throw new Error("deploy sem URL: confira se o subdomínio workers.dev foi criado no painel do Cloudflare");

// 3. segredos
const names = ["TELEGRAM_BOT_TOKEN", "SERPAPI_KEY", "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "UNSPLASH_ACCESS_KEY", "PEXELS_API_KEY"];
const sec = { TG_WEBHOOK_SECRET: randomBytes(24).toString("hex") };
names.forEach(n => { if (process.env[n]) sec[n] = process.env[n]; });
writeFileSync("/tmp/sec.json", JSON.stringify(sec));
try { run(`${W} secret bulk /tmp/sec.json`); } finally { unlinkSync("/tmp/sec.json"); }
console.log("segredos enviados:", Object.keys(sec).join(", "));

// 4. webhook do Telegram
if (sec.TELEGRAM_BOT_TOKEN) {
  await new Promise(r => setTimeout(r, 4000));
  const r = await fetch(`${url}/tg/setup?key=${sec.TG_WEBHOOK_SECRET}`).then(r => r.json()).catch(e => ({ error: String(e) }));
  console.log("telegram:", JSON.stringify({ ok: r?.hook?.ok, bot: r?.bot, error: r?.error || r?.hook?.description }));
}

// 5. URL para o site
writeFileSync("../assets/js/api-config.js", `/* gerado pelo deploy da API */\nwindow.VG_API = ${JSON.stringify(url)};\n`);
const summary = process.env.GITHUB_STEP_SUMMARY;
if (summary) writeFileSync(summary, `### vitor-api\n\nURL: ${url}\n\nSegredos: ${Object.keys(sec).filter(k => k !== "TG_WEBHOOK_SECRET").join(", ") || "nenhum"}\n`, { flag: "a" });
